// Dependencies
import * as moment from 'moment-timezone';
import NP from 'number-precision';
import * as _ from 'lodash';
import Sequelize from 'sequelize';
import { AlchemySubscription } from 'alchemy-sdk';
import * as express from 'express';
import { Job } from 'bull';
const { Op } = Sequelize;

// Config
import config from '../../config';

// To resolve express request
import '../../middleware/parseClientInfo';

// Models
import { MarketplaceAssignment } from '../../sequelize/models/MarketplaceAssignment';
import { MarketItem } from '../../sequelize/models/MarketItem';
import { TradeOffer } from '../../sequelize/models/TradeOffer';
import { TradeActivity } from '../../sequelize/models/TradeActivity';
import { Transaction } from '../../sequelize/models/Transaction';
import { Chicken } from '../../sequelize/models/Chicken';
import { TokenTradeActivity } from '../../sequelize/models/TokenTradeActivity';
import { TradePreference } from '../../sequelize/models/TradePreference';
import { TokenTradeOffer } from '../../sequelize/models/TokenTradeOffer';
import { UserWallet } from '../../sequelize/models/UserWallet';

// Services
import { toChecksumAddress } from '../contracts/web3Service';
import { redisLock } from '../redisLock';
import { isDeploying, checkDeployment, checkBetaUserOnly } from '../settingService';
import { getChickenFilter, checkChickenStatus } from '../chickenService';
import { checkBlackList } from '../blackListService';

// Contracts
import {
  createMarketItem,
  editMarketItem,
  cancelMarketItem,
  cancelMultipleMarketItems,
  makeOffer,
  editOffer,
  cancelOrDeclineOffer,
  declineMultipleOffers,
  checkMarketplaceTransaction,
  isMarketplaceContractSuccess,
  getMarketFeePercent,
  getMarketFeeRecipient,
  fetchMarketItemById,
  fetchTradeOfferById,
} from '../contracts/marketplaceContractService';
import { getSuccessfulTransactionHashAndReceipt, getContractType, isOwnerOfToken, getMarketplaceContract, isAllTokensApproved } from '../contracts/web3Service';
import { isCollectionWhitelisted } from '../contracts/collectionManagerContractService';
import { getWethBalance } from '../contracts/wethContractService';
import { subscribeAlchemy, getTransactionByHash } from '../contracts/alchemyService';

// Utils
import { log, sleep } from '../../utils';

// Types
import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import { MarketplaceAssignmentType } from '../../types/marketplace/marketplaceAssignmentType';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { TransactionType } from '../../types/transactions/transactionType';
import { TransactionCategory } from '../../types/transactions/transactionCategory';
import { MarketplaceTradeType } from '../../types/marketplace/marketplaceTradeType';
import { ContractType } from '../../types/contracts/contractType';

// Validation Schemas
import {
  createMarketItemSchema,
  editMarketItemSchema,
  purchaseMarketItemSchema,
  cancelMarketItemSchema,
  makeOfferSchema,
  editOfferSchema,
  fulfillOfferSchema,
  cancelOrDeclineOfferSchema,
  replaceTradePreferenceSchema,
} from '../../validation/validationSchemas';

// Errors
import ContractError from '../../errors/contractError';

// Validations
const checkMarketItemAvailability = async (marketItem: MarketItem) => {
  if (!marketItem) {
    throw new Error('Listing not found');
  }

  const {
    nftContract, soldAt, canceledAt, assignmentType,
  } = marketItem;
  if (soldAt) {
    const contractType = await getContractType(nftContract);
    throw new Error(`This ${contractType} has already been sold out`);
  }

  if (canceledAt || assignmentType === MarketplaceAssignmentType.AutoCancelMarketItem) {
    throw new Error('Listing has already been canceled');
  }
};

const checkTradeOfferAvailability = (tradeOffer: TradeOffer) => {
  if (!tradeOffer) {
    throw new Error('Trade offer not found');
  }

  const {
    canceledAt, declinedAt, fulfilledAt, assignmentType,
  } = tradeOffer;
  if (fulfilledAt) {
    throw new Error('Trade offer has already been accepted');
  }

  if (canceledAt) {
    throw new Error('Trade offer has already been canceled');
  }

  if (declinedAt || assignmentType === MarketplaceAssignmentType.AutoDeclineOffer) {
    throw new Error('Trade offer has already been declined');
  }
};

const checkTradePreference = async ({
  tradePreference,
  nftContract,
  tokenIds,
}: {
  tradePreference: TradePreference,
  nftContract: string,
  tokenIds: number[],
}) => {
  const preference = tradePreference?.preference;
  if (!preference || !tokenIds?.length) {
    return;
  }

  const contractType = await getContractType(nftContract);
  switch (contractType) {
    case ContractType.Chicken:
      {
        const chickenFilter = await getChickenFilter(preference);
        const chickens = await Chicken.findAll({
          where: {
            ...chickenFilter,
            id: tokenIds,
          },
        });
        const chickenIds = chickens.map((chicken) => chicken.id);
        const missingTokenIds = _.difference(tokenIds, chickenIds);
        if (missingTokenIds.length > 0) {
          throw new Error(`Mismatching ${_.capitalize(contractType)} - ${missingTokenIds.join(', ')} with the trade preference`);
        }
      }
      break;

    default:
      break;
  }
};

const checkTradeOfferRequirements = async ({
  userWalletId,
  marketItem,
  nftContract,
  tokensAttached,
  isCheckTokenApproval,
  price,
  isFulfillOffer = false,
}: {
  userWalletId: string,
  marketItem: MarketItem,
  nftContract: string,
  tokensAttached: number[],
  isCheckTokenApproval: boolean,
  price: number,
  isFulfillOffer?: boolean,
}) => {
  const { tradeType, minimum } = marketItem;
  const contractType = await getContractType(nftContract);

  if (tradeType === MarketplaceTradeType.NoTrade) {
    throw new Error(`The ${contractType} owner won't receive any offer`);
  }

  if (price < minimum) {
    throw new Error(`Price can not be lower than the minimum price of ${minimum} WETH`);
  }

  const weth = await getWethBalance(userWalletId);
  if (weth < price) {
    const buyerText = isFulfillOffer ? 'The buyer has' : 'You have';
    throw new Error(`${buyerText} insufficient funds.`);
  }

  if (tokensAttached?.length) {
    if (tradeType === MarketplaceTradeType.NoTokens) {
      throw new Error('Trade is not allowed for this token');
    }

    const isWhiteListed = await isCollectionWhitelisted(nftContract);
    if (!isWhiteListed) {
      throw new Error('Contract is not whitelisted');
    }

    if (isCheckTokenApproval) {
      const isAllTokensApprovedForMarketplace = await isAllTokensApproved(userWalletId, nftContract, config.MARKETPLACE_CONTRACT.address);
      if (!isAllTokensApprovedForMarketplace) {
        throw new Error(`${_.capitalize(contractType)}is not approved for marketplace`);
      }
    }

    for (const tokenId of tokensAttached) {
      const isTokenOwner = await isOwnerOfToken(userWalletId, nftContract, tokenId);
      if (!isTokenOwner) {
        throw new Error(`This ${contractType} - ${tokenId} doesn't belong to you`);
      }
    }
  }
};

const checkMarketItemRequirements = async ({
  userWalletId,
  nftContract,
  tokenId,
  isCheckTokenApproval,
  tradeType,
  price,
}: {
  userWalletId: string,
  nftContract: string,
  tokenId: number,
  isCheckTokenApproval: boolean,
  tradeType: MarketplaceTradeType,
  price: number,
}) => {
  const isWhiteListed = await isCollectionWhitelisted(nftContract);
  if (!isWhiteListed) {
    throw new Error('Contract is not whitelisted');
  }

  if (isCheckTokenApproval) {
    const isAllTokensApprovedForMarketplace = await isAllTokensApproved(userWalletId, nftContract, config.MARKETPLACE_CONTRACT.address);
    if (!isAllTokensApprovedForMarketplace) {
      const contractType = await getContractType(nftContract);
      throw new Error(`${_.capitalize(contractType)} is not approved for marketplace`);
    }
  }

  const isTokenOwner = await isOwnerOfToken(userWalletId, nftContract, tokenId);
  if (!isTokenOwner) {
    const contractType = await getContractType(nftContract);
    throw new Error(`This ${contractType} doesn't belong to the seller`);
  }

  if (tradeType === MarketplaceTradeType.OfferOnly && price > 0) {
    throw new Error('Price should be zero for this trade type');
  }
};

export const getTradePreferenceForTradeType = async ({
  nftContract, tokenId, tradeType,
}: {
  nftContract: string, tokenId: number, tradeType: MarketplaceTradeType,
}) => {
  if (![MarketplaceTradeType.Preference, MarketplaceTradeType.CustomPreference].includes(tradeType)) {
    return null;
  }

  return TradePreference.findOne({
    where: {
      nftContract,
      tokenId: tradeType === MarketplaceTradeType.Preference ? null : tokenId,
    },
  });
};

const getTradeOfferIdsToDecline = async ({
  userWalletId,
  nftContract,
  marketItemId,
  tradeType,
  tokenId,
  preference,
  tradeOfferIdsToExclude,
}: {
  userWalletId: string,
  nftContract: string,
  marketItemId: number,
  tradeType: MarketplaceTradeType,
  tokenId: number,
  preference: any,
  tradeOfferIdsToExclude: number[],
}) => {
  if (tradeType === MarketplaceTradeType.Any) {
    return [];
  }

  const marketItemCondition: Sequelize.FindOptions = {
    where: {},
    include: [],
  };

  if (nftContract) {
    marketItemCondition.where = {
      ...marketItemCondition.where,
      nftContract,
    };
  }

  if (userWalletId) {
    marketItemCondition.where = {
      ...marketItemCondition.where,
      seller: userWalletId,
    };
  }

  if (marketItemId) {
    marketItemCondition.where = {
      ...marketItemCondition.where,
      id: marketItemId,
    };
  }

  if (tradeType) {
    marketItemCondition.where = {
      ...marketItemCondition.where,
      tradeType,
    };
  }

  if (tokenId) {
    marketItemCondition.where = {
      ...marketItemCondition.where,
      tokenId,
    };
  }

  const tradeOfferCondition: Sequelize.Includeable = {
    model: TradeOffer.scope(['defaultScope', 'active']),
    where: {},
    required: true,
  };

  if (tradeOfferIdsToExclude?.length) {
    tradeOfferCondition.where = {
      ...tradeOfferCondition.where,
      id: {
        [Op.notIn]: tradeOfferIdsToExclude,
      },
    };
  }

  (marketItemCondition.include as Sequelize.Includeable[]).push(tradeOfferCondition);
  const marketItems = await MarketItem.unscoped().findAll(marketItemCondition);
  if (!marketItems.length) {
    // return empty array when there's no market item with this trade preference b/c it requires no contract call
    return [];
  }

  const tradeOfferIds = [];
  for (const marketItem of marketItems) {
    for (const tradeOffer of marketItem.tradeOffers) {
      if (!tradeType) { // undefined or NoTrade
        tradeOfferIds.push(tradeOffer.id);
        continue;
      }

      // tradeType === TradeType.NoTokens || TradeType.Preference || TradeType.CustomPreference
      const { tokensAttached } = tradeOffer;
      if (!tokensAttached?.length) {
        continue;
      }

      if (tradeType === MarketplaceTradeType.NoTokens) {
        tradeOfferIds.push(tradeOffer.id);
        continue;
      }

      const chickenFilter = await getChickenFilter(preference);
      const chickens = await Chicken.findAll({
        where: {
          ...chickenFilter,
          id: tokensAttached,
        },
      });
      const chickenIds = chickens.map((chicken) => chicken.id);
      const missingTokenIds = _.difference(tokensAttached, chickenIds);
      if (missingTokenIds.length > 0) {
        tradeOfferIds.push(tradeOffer.id);
      }
    }
  }

  return tradeOfferIds;
};

export const markTradeOffersToDecline = async ({
  userWalletId,
  nftContract,
  marketItemId,
  tradeType,
  tokenId,
  preference,
  tradeOfferIdsToExclude,
  reason,
  transaction,
}: {
  userWalletId: string,
  nftContract?: string,
  marketItemId?: number,
  tradeType?: MarketplaceTradeType,
  tokenId?: number,
  preference?: any,
  tradeOfferIdsToExclude?: number[],
  reason: string,
  transaction: Sequelize.Transaction,
}) => {
  const tradeOfferIdsToDecline = await getTradeOfferIdsToDecline({
    userWalletId,
    nftContract,
    marketItemId,
    tradeType,
    tokenId,
    preference,
    tradeOfferIdsToExclude,
  });
  if (!tradeOfferIdsToDecline?.length) {
    return;
  }

  const assignmentType = MarketplaceAssignmentType.AutoDeclineOffer;
  for (const tradeOfferId of tradeOfferIdsToDecline) {
    const tradeOffer = await TradeOffer.scope(['defaultScope', 'active']).findByPk(tradeOfferId);
    if (!tradeOffer) {
      continue;
    }

    await tradeOffer.update({
      assignmentType,
      assignmentStatus: AssignmentStatus.Pending,
      syncedAt: null,
    }, { transaction });

    const marketItem = await MarketItem.unscoped().findByPk(tradeOffer.marketItemId);
    await MarketplaceAssignment.create({
      userWalletId,
      type: assignmentType,
      marketItemId: tradeOffer.marketItemId,
      nftContract: tradeOffer.nftContract,
      tokenId: marketItem.tokenId,
      tradeOfferId,
      data: {
        reason,
      },
    }, {
      transaction,
    });
  }
};

export const markMarketItemToCancel = async (nftContract: string, tokenId: number, transaction: Sequelize.Transaction) => {
  const marketItem = await MarketItem.scope(['defaultScope', 'active']).findOne({
    where: {
      nftContract,
      tokenId,
    },
  });
  if (marketItem) {
    const { id: marketItemId, seller } = marketItem;
    await redisLock([`${config.lock.marketplace}/${marketItemId}`], 30 * 1000, async () => {
      await marketItem.update({
        assignmentType: MarketplaceAssignmentType.AutoCancelMarketItem,
        assignmentStatus: AssignmentStatus.Pending,
        syncedAt: null,
      }, { transaction });

      await MarketplaceAssignment.create({
        userWalletId: seller,
        type: MarketplaceAssignmentType.AutoCancelMarketItem,
        marketItemId,
        nftContract,
        tokenId,
      }, { transaction });
    });
  }
};

// TODO: implement MarketItemIdPool
export const getLastMarketItemId = async (transaction: Sequelize.Transaction) => {
  const lastMarketItem = await MarketItem.unscoped().findOne({
    order: [['id', 'DESC']],
    transaction,
  });

  let lastMarketItemId = (lastMarketItem?.id || 0) + 1;
  let loop = true;

  do {
    const contractMarketItem = await fetchMarketItemById(lastMarketItemId);
    const contractMarketItemId = contractMarketItem.id;

    if (contractMarketItemId !== lastMarketItemId) {
      loop = false;
    } else {
      lastMarketItemId += 1;
    }
  } while (loop);

  return lastMarketItemId;
};

export const getLastTradeOfferId = async (transaction: Sequelize.Transaction) => {
  const lastTradeOffer = await TradeOffer.unscoped().findOne({
    order: [['id', 'DESC']],
    transaction,
  });

  let lastTradeOfferId = (lastTradeOffer?.id || 0) + 1;
  let loop = true;

  do {
    const contractTradeOffer = await fetchTradeOfferById(lastTradeOfferId);
    const contractTradeOfferId = contractTradeOffer.id;

    if (contractTradeOfferId !== lastTradeOfferId) {
      loop = false;
    } else {
      lastTradeOfferId += 1;
    }
  } while (loop);

  return lastTradeOfferId;
};

const checkCreateMarketItem = async (assignmentType: MarketplaceAssignmentType, req: express.Request, {
  isCheckTokenApproval,
  transaction,
}: {
  isCheckTokenApproval: boolean,
  transaction?: Sequelize.Transaction,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await createMarketItemSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const {
    marketItemId, nftContract, tokenId, price, minimum, tradeType, gasLimit,
  } = schemaResult;

  await checkBlackList(nftContract, tokenId);

  const contractType = await getContractType(nftContract);
  switch (contractType) {
    case ContractType.Chicken:
      await checkChickenStatus(tokenId);
      break;

    default:
      break;
  }

  await checkMarketItemRequirements({
    userWalletId,
    nftContract,
    tokenId,
    isCheckTokenApproval,
    tradeType,
    price,
  });

  if (gasLimit) {
    if (!marketItemId) {
      throw new Error('MarketItemId required!');
    }

    return { marketItemId, gasLimit };
  }

  const tradePreference = await getTradePreferenceForTradeType({
    nftContract, tokenId, tradeType,
  });

  const marketItemData: Partial<MarketItem> = {
    seller: userWalletId,
    nftContract,
    tokenId,
    price,
    minimum,
    tradeType,
    tradePreferenceId: tradePreference?.id,
    assignmentType,
    assignmentStatus: AssignmentStatus.Pending,
  };

  // to prevent conflict between the database and the contract
  const marketItem = await redisLock([`${config.lock.marketplace}/lastMarketItemId`], 30 * 1000, async () => {
    marketItemData.id = await getLastMarketItemId(transaction);

    log.info({
      func: 'checkCreateMarketItem',
      marketItemData,
    });

    return MarketItem.create(marketItemData, {
      transaction,
    });
  });

  return {
    marketItemId: marketItem.id,
    gasLimit: config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

const checkEditMarketItem = async (req: express.Request, {
  isCheckTokenApproval,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await editMarketItemSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const {
    marketItemId, gasLimit, tradeType, price,
  } = schemaResult;
  const marketItem = await MarketItem.findByPk(marketItemId);
  await checkMarketItemAvailability(marketItem);
  const { nftContract, tokenId } = marketItem;

  const { seller } = marketItem;
  if (toChecksumAddress(userWalletId) !== toChecksumAddress(seller)) {
    throw new Error('You are not a seller of this token');
  }

  await checkMarketItemRequirements({
    userWalletId,
    nftContract,
    tokenId,
    isCheckTokenApproval,
    tradeType: tradeType !== undefined ? tradeType : marketItem.tradeType,
    price: price !== undefined ? price : marketItem.price,
  });

  return {
    marketItemId,
    gasLimit: gasLimit || config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

const checkPurchaseMarketItem = async (req: express.Request, {
  isCheckTokenApproval,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await purchaseMarketItemSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const { marketItemId, gasLimit } = schemaResult;
  const marketItem = await MarketItem.findByPk(marketItemId);
  await checkMarketItemAvailability(marketItem);
  const {
    nftContract, seller, tokenId, tradeType, price,
  } = marketItem;

  if (toChecksumAddress(userWalletId) === toChecksumAddress(seller)) {
    throw new Error('You can not buy this item because you listed it');
  }

  await checkMarketItemRequirements({
    userWalletId: marketItem.seller,
    nftContract,
    tokenId,
    isCheckTokenApproval,
    tradeType,
    price,
  });

  if (price === 0) {
    throw new Error('Price should be greater than zero to purchase');
  }

  const weth = await getWethBalance(userWalletId);
  if (weth < price) {
    throw new Error(`You have insufficient funds (${weth} WETH) to purchase this token (${price} WETH).`);
  }

  // on check
  let estimatedGasLimit = null;
  if (!gasLimit) {
    // estimatedGasLimit = await estimateGasLimitForPurchaseMarketItem(marketItemId, userWalletId);
    estimatedGasLimit = config.CUSTOM_GAS_LIMIT;
  }

  return {
    marketItemId,
    gasLimit: gasLimit || estimatedGasLimit,
  };
};

const checkCancelMarketItem = async (req: express.Request) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await cancelMarketItemSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const { marketItemId, gasLimit } = schemaResult;
  const marketItem = await MarketItem.findByPk(marketItemId);
  await checkMarketItemAvailability(marketItem);

  const { seller } = marketItem;
  if (toChecksumAddress(userWalletId) !== toChecksumAddress(seller)) {
    throw new Error('You are not a seller of this token');
  }

  return {
    marketItemId,
    gasLimit: gasLimit || config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

const checkMakeOffer = async (assignmentType: MarketplaceAssignmentType, req: express.Request, {
  isCheckTokenApproval,
  transaction,
}: {
  isCheckTokenApproval: boolean,
  transaction?: Sequelize.Transaction,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await makeOfferSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const {
    marketItemId,
    tradeOfferId,
    nftContract,
    price,
    tokensAttached,
    gasLimit,
  } = schemaResult;

  const marketItem = await MarketItem.findByPk(marketItemId);
  await checkMarketItemAvailability(marketItem);

  await checkTradeOfferRequirements({
    userWalletId,
    marketItem,
    nftContract,
    tokensAttached,
    isCheckTokenApproval,
    price,
  });

  const { tradePreferenceId } = marketItem;
  const tradePreference = tradePreferenceId && await TradePreference.findByPk(tradePreferenceId);
  // For now, seller and buyer has the same contract but we might want to use the different contracts to trade with the different tokens in the future
  await checkTradePreference({
    tradePreference,
    nftContract,
    tokenIds: tokensAttached,
  });

  if (gasLimit) {
    if (!tradeOfferId) {
      throw new Error('TradeOfferId required!');
    }

    return { tradeOfferId, gasLimit };
  }

  const tradeOfferData: Partial<TradeOffer> = {
    marketItemId,
    offerMaker: userWalletId,
    nftContract,
    tokensAttached,
    price,
    assignmentType,
    assignmentStatus: AssignmentStatus.Pending,
  };

  // to prevent conflict between the database and the contract
  const tradeOffer = await redisLock([`${config.lock.marketplace}/lastTradeOfferId`], 30 * 1000, async () => {
    tradeOfferData.id = await getLastTradeOfferId(transaction);

    log.info({
      func: 'checkMakeOffer',
      tradeOfferData,
    });

    return TradeOffer.create(tradeOfferData, {
      transaction,
    });
  });

  return {
    tradeOfferId: tradeOffer.id,
    gasLimit: config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

const checkEditOffer = async (req: express.Request, {
  isCheckTokenApproval,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await editOfferSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const {
    tradeOfferId,
    nftContract,
    price,
    tokensAttached,
    gasLimit,
  } = schemaResult;

  const tradeOffer = await TradeOffer.findByPk(tradeOfferId, {
    include: [{
      model: MarketItem,
      required: true,
    }],
  });
  checkTradeOfferAvailability(tradeOffer);

  const { marketItem, offerMaker } = tradeOffer;
  if (toChecksumAddress(userWalletId) !== toChecksumAddress(offerMaker)) {
    throw new Error('You are not an owner of this trade offer');
  }

  await checkMarketItemAvailability(marketItem);

  await checkTradeOfferRequirements({
    userWalletId,
    marketItem,
    nftContract,
    tokensAttached,
    isCheckTokenApproval,
    price,
  });

  const { tradePreferenceId } = marketItem;
  const tradePreference = tradePreferenceId && await TradePreference.findByPk(tradePreferenceId);
  // For now, seller and buyer has the same contract but we might want to use the different contracts to trade with the different tokens in the future
  await checkTradePreference({
    tradePreference,
    nftContract,
    tokenIds: tokensAttached,
  });

  return {
    tradeOfferId,
    gasLimit: gasLimit || config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

const checkFulfillOffer = async (req: express.Request, {
  isCheckTokenApproval,
} = {
  isCheckTokenApproval: true,
}) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await fulfillOfferSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const { tradeOfferId, gasLimit } = schemaResult;
  const tradeOffer = await TradeOffer.findByPk(tradeOfferId, {
    include: [{
      model: MarketItem,
      required: true,
    }],
  });
  checkTradeOfferAvailability(tradeOffer);

  const { marketItem } = tradeOffer;
  await checkMarketItemAvailability(marketItem);

  const {
    nftContract, seller, tokenId, tradeType,
  } = marketItem;

  if (toChecksumAddress(userWalletId) !== toChecksumAddress(seller)) {
    const contractType = await getContractType(nftContract);
    throw new Error(`You are not a seller of this ${contractType}`);
  }

  await checkMarketItemRequirements({
    userWalletId,
    nftContract,
    tokenId,
    isCheckTokenApproval,
    tradeType,
    price: marketItem.price,
  });

  const { offerMaker, tokensAttached, price } = tradeOffer;
  await checkTradeOfferRequirements({
    userWalletId: offerMaker,
    marketItem,
    nftContract: tradeOffer.nftContract,
    tokensAttached,
    isCheckTokenApproval,
    price,
    isFulfillOffer: true,
  });

  let estimatedGasLimit = null;
  if (!gasLimit) {
    // estimatedGasLimit = await estimateGasLimitForFulfillOffer(tradeOfferId, userWalletId);
    estimatedGasLimit = config.CUSTOM_GAS_LIMIT;
  }

  return {
    tradeOfferId,
    gasLimit: gasLimit || estimatedGasLimit,
  };
};

const checkCancelOrDeclineOffer = async (req: express.Request) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await cancelOrDeclineOfferSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const { tradeOfferId, gasLimit } = schemaResult;
  const tradeOffer = await TradeOffer.findByPk(tradeOfferId, {
    include: [{
      model: MarketItem,
      required: true,
    }],
  });
  checkTradeOfferAvailability(tradeOffer);

  const { seller } = tradeOffer.marketItem;
  const { offerMaker } = tradeOffer;

  if (toChecksumAddress(userWalletId) !== toChecksumAddress(seller)
    && toChecksumAddress(userWalletId) !== toChecksumAddress(offerMaker)) {
    throw new Error('You are not an owner or receiver of this trade offer');
  }

  return {
    tradeOfferId,
    gasLimit: gasLimit || config.BICONOMY_CUSTOM_GAS_LIMIT,
  };
};

export const checkReplaceTradePreference = async (req: express.Request) => {
  const { id: userWalletId } = req.user as UserWallet;
  const schemaResult = await replaceTradePreferenceSchema.validateAsync({
    ...req.body,
    ...req.params,
  });
  const {
    nftContract, tokenId,
  } = schemaResult;

  if (tokenId) {
    const isTokenOwner = await isOwnerOfToken(userWalletId, nftContract, tokenId);
    if (!isTokenOwner) {
      const contractType = await getContractType(nftContract);
      throw new Error(`This ${contractType} - ${tokenId} doesn't belong to you`);
    }
  }
};

export const checkMarketplaceAssignment = async (assignmentType: MarketplaceAssignmentType, req: express.Request, {
  isCheckTokenApproval = true,
  transaction,
}: {
  isCheckTokenApproval?: boolean,
  transaction?: Sequelize.Transaction,
} = {
  isCheckTokenApproval: true,
}): Promise<{
  marketItemId?: number,
  tradeOfferId?: number,
  gasLimit: number,
}> => {
  const { id: userWalletId } = req.user as UserWallet;

  // check if deployment is in progress
  await checkDeployment();

  // check beta user enabled
  await checkBetaUserOnly(userWalletId, 'Sorry, marketplace is currently limited to beta users.');

  const numberOfPendingAssignments = await MarketplaceAssignment.count({
    where: {
      userWalletId,
      status: AssignmentStatus.Pending,
      type: {
        [Op.notIn]: [MarketplaceAssignmentType.AutoDeclineOffer, MarketplaceAssignmentType.AutoCancelMarketItem],
      },
    },
  });
  if (numberOfPendingAssignments > 0) {
    throw new Error('You currently have a marketplace transaction pending.');
  }

  switch (assignmentType) {
    case MarketplaceAssignmentType.CreateMarketItem:
      return checkCreateMarketItem(assignmentType, req, {
        isCheckTokenApproval,
        transaction,
      });

    case MarketplaceAssignmentType.EditMarketItem:
      return checkEditMarketItem(req, {
        isCheckTokenApproval,
      });

    case MarketplaceAssignmentType.PurchaseMarketItem:
      return checkPurchaseMarketItem(req, {
        isCheckTokenApproval,
      });

    case MarketplaceAssignmentType.CancelMarketItem:
      return checkCancelMarketItem(req);

    case MarketplaceAssignmentType.MakeOffer:
      return checkMakeOffer(assignmentType, req, {
        isCheckTokenApproval,
        transaction,
      });

    case MarketplaceAssignmentType.EditOffer:
      return checkEditOffer(req, {
        isCheckTokenApproval,
      });

    case MarketplaceAssignmentType.FulfillOffer:
      return checkFulfillOffer(req, {
        isCheckTokenApproval,
      });

    case MarketplaceAssignmentType.CancelOrDeclineOffer:
      return checkCancelOrDeclineOffer(req);

    default:
      throw new Error('Invalid marketplace operation');
  }
};

/* Contract definition
struct MarketItem {
  uint256 itemId;
  address nftContract;
  uint256 tokenId;
  address seller;
  address buyer;
  uint256 price;
  TradeType tradeType;
  uint256 minimum;
  uint256 modifiedAt;
  uint256 soldAt;
  uint256 canceledAt;
  uint256 expiresAt;
}

struct TradeOffer {
  uint256 offerId;
  uint256 marketItemId;
  address offerMaker;
  address nftContract;
  uint256[] tokensAttached;
  uint256 amount;
  uint256 modifiedAt;
  uint256 fulfilledAt;
  uint256 canceledAt;
  uint256 declinedAt;
  uint256 expiresAt;
}

struct Trade {
  uint256 marketItemId;
  uint256 tradeOfferId;
  address nftContract;
  uint256 tokenId;
  address seller;
  address buyer;
  uint256 price;
  address offeredNftContract;
  uint256[] tokensAttached;
  uint256 marketFee;
  uint256 timestamp;
}
*/

const updateMarketplaceAssignment = async ({
  marketplaceAssignment,
  status,
  paidStatus,
  transactionHash,
  txHashes,
  errorMsg,
  transaction, // sequelize transaction
}: {
  marketplaceAssignment: MarketplaceAssignment,
  status: AssignmentStatus,
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  errorMsg?: string,
  transaction: Sequelize.Transaction, // sequelize transaction
}) => marketplaceAssignment.update({
  status,
  paidStatus,
  error: errorMsg
    ? {
      message: errorMsg,
    }
    : null,
  transactionHash,
  txHashes,
}, {
  transaction,
});

export const afterCreateMarketItem = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus,
  transactionHash,
  txHashes,
  syncedAt,
  transaction,
}: {
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  syncedAt?: Date,
  transaction: Sequelize.Transaction,
}) => {
  const { marketItemId } = marketplaceAssignment;
  const marketItem = await MarketItem.unscoped().findByPk(marketItemId, { transaction });
  if (!marketItem) {
    return;
  }

  await marketItem.update({
    assignmentType: MarketplaceAssignmentType.CreateMarketItem,
    assignmentStatus: AssignmentStatus.Success,
    soldAt: null,
    canceledAt: null,
    syncedAt,
  }, {
    transaction,
  });

  const contractType = await getContractType(marketItem.nftContract);
  switch (contractType) {
    case ContractType.Chicken:
      await Chicken.update({
        lastActiveMarketItemId: marketItem.id,
      }, {
        where: {
          id: marketItem.tokenId,
        },
        transaction,
      });
      break;

    default:
      break;
  }

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const createMarketItemWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    nftContract,
    tokenId,
    price,
    minimum,
    tradeType,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    createMarketItem(userWalletId, marketItemId, nftContract, tokenId, price, minimum, tradeType, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'createMarketItemWorker',
          userWalletId,
          marketItemId,
          nftContract,
          tokenId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `createMarketItemWorker On txHash For Market Item ${marketItemId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'createMarketItemWorker',
          userWalletId,
          marketItemId,
          nftContract,
          tokenId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `createMarketItemWorker On receipt For Market Item ${marketItemId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'createMarketItemWorker',
            userWalletId,
            marketItemId,
            nftContract,
            tokenId,
            price,
            minimum,
            tradeType,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `createMarketItemWorker/getSuccessfulTransactionHashAndReceipt Error For MarketItem ${marketItemId}`);
          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2: any) => {
          log.error({
            func: 'createMarketItemWorker',
            userWalletId,
            marketItemId,
            nftContract,
            tokenId,
            price,
            minimum,
            tradeType,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `createMarketItemWorker/isMarketplaceContractSuccess Error For MarketItem ${marketItemId}`);
        });

        log.error({
          func: 'createMarketItemWorker',
          userWalletId,
          marketItemId,
          nftContract,
          tokenId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `createMarketItemWorker On Error For MarketItem ${marketItemId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([`${config.lock.marketplace}/${userWalletId}`], 30 * 1000, async () => MarketItem.sequelize.transaction(async (t) => afterCreateMarketItem(marketplaceAssignment, {
    paidStatus,
    transactionHash,
    txHashes,
    transaction: t,
  })));
};

export const afterEditMarketItem = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus,
  transactionHash,
  txHashes,
  syncedAt,
  transaction,
}: {
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  syncedAt?: Date,
  transaction: Sequelize.Transaction,
}) => {
  const { marketItemId } = marketplaceAssignment;
  const marketItem = await MarketItem.findByPk(marketItemId);
  if (!marketItem) {
    return;
  }

  const {
    tradeType, price, minimum, userWalletId,
  } = marketplaceAssignment;

  if (tradeType !== marketItem.tradeType) {
    const contractType = await getContractType(marketItem.nftContract);
    await markTradeOffersToDecline({
      userWalletId,
      marketItemId,
      tradeType,
      reason: `The ${contractType} owner has updated the trade type`,
      transaction,
    });
  }

  const tradePreference = await getTradePreferenceForTradeType({
    nftContract: marketItem.nftContract,
    tokenId: marketItem.tokenId,
    tradeType,
  });

  await marketItem.update({
    price,
    minimum,
    tradeType,
    tradePreferenceId: tradePreference?.id || null,
    assignmentType: MarketplaceAssignmentType.EditMarketItem,
    assignmentStatus: AssignmentStatus.Success,
    soldAt: null,
    canceledAt: null,
    syncedAt,
  }, {
    transaction,
  });

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const editMarketItemWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    price,
    minimum,
    tradeType,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    editMarketItem(userWalletId, marketItemId, price, minimum, tradeType, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'editMarketItemWorker',
          userWalletId,
          marketItemId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `editMarketItemWorker On txHash For Market Item ${marketItemId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'editMarketItemWorker',
          userWalletId,
          marketItemId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `editMarketItemWorker On receipt For Market Item ${marketItemId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'editMarketItemWorker',
            userWalletId,
            marketItemId,
            price,
            minimum,
            tradeType,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `editMarketItemWorker/getSuccessfulTransactionHashAndReceipt Error For MarketItem ${marketItemId}`);

          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2: any) => {
          log.error({
            func: 'editMarketItemWorker',
            userWalletId,
            marketItemId,
            price,
            minimum,
            tradeType,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `editMarketItemWorker/isMarketplaceContractSuccess Error For MarketItem ${marketItemId}`);
        });

        log.error({
          func: 'editMarketItemWorker',
          userWalletId,
          marketItemId,
          price,
          minimum,
          tradeType,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `editMarketItemWorker On Error For MarketItem ${marketItemId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => MarketplaceAssignment.sequelize.transaction(async (t) => afterEditMarketItem(marketplaceAssignment, {
    paidStatus,
    transactionHash,
    txHashes,
    transaction: t,
  })));
};

export const afterCancelMarketItem = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus, transactionHash, txHashes, syncedAt, canceledAt, transaction,
}: {
  paidStatus: TransactionPaidStatus, transactionHash?: string, txHashes?: string[], syncedAt?: Date, canceledAt?: Date, transaction: Sequelize.Transaction,
}) => {
  const {
    userWalletId,
    marketItemId,
  } = marketplaceAssignment;

  const marketItem = await MarketItem.scope('active').findByPk(marketItemId);
  if (!marketItem) {
    return;
  }

  const contractType = await getContractType(marketItem.nftContract);
  switch (contractType) {
    case ContractType.Chicken:
      await Chicken.update({
        lastActiveMarketItemId: null,
      }, {
        where: {
          id: marketItem.tokenId,
        },
        transaction,
      });
      break;

    default:
      break;
  }

  await markTradeOffersToDecline({
    userWalletId,
    marketItemId,
    reason: `The ${contractType} owner has canceled a listing`,
    transaction,
  });

  await marketItem.update({
    assignmentType: MarketplaceAssignmentType.CancelMarketItem,
    assignmentStatus: AssignmentStatus.Success,
    canceledAt: canceledAt || new Date(),
    soldAt: null,
    syncedAt,
  }, {
    transaction,
  });

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const cancelMarketItemWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    cancelMarketItem(userWalletId, marketItemId, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'cancelMarketItemWorker',
          userWalletId,
          marketItemId,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `cancelMarketItemWorker On txHash For Market Item ${marketItemId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'cancelMarketItemWorker',
          userWalletId,
          marketItemId,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `cancelMarketItemWorker On receipt For Market Item ${marketItemId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'cancelMarketItemWorker',
            userWalletId,
            marketItemId,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `cancelMarketItemWorker/getSuccessfulTransactionHashAndReceipt Error For MarketItem ${marketItemId}`);

          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2) => {
          log.error({
            func: 'cancelMarketItemWorker',
            userWalletId,
            marketItemId,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `cancelMarketItemWorker/isMarketplaceContractSuccess Error For MarketItem ${marketItemId}`);
        });

        log.error({
          func: 'cancelMarketItemWorker',
          userWalletId,
          marketItemId,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `cancelMarketItemWorker On Error For MarketItem ${marketItemId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => MarketItem.sequelize.transaction(async (t) => afterCancelMarketItem(marketplaceAssignment, {
    paidStatus, transactionHash, txHashes, transaction: t,
  })));
};

export const afterPurchaseMarketItem = async (marketplaceAssignment: MarketplaceAssignment, paidStatus: TransactionPaidStatus, transaction: Sequelize.Transaction) => {
  const {
    userWalletId,
    marketItemId,
    transactionHash,
  } = marketplaceAssignment;

  const marketFeePercent = await getMarketFeePercent();
  const marketFeeRecipient = await getMarketFeeRecipient();

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => {
    const marketItem = await MarketItem.findByPk(marketItemId);
    if (!marketItem) {
      throw new Error('MarketItem not found');
    }

    const now = moment.utc().toDate();
    const { seller, price, tokenId } = marketItem;
    const buyer = userWalletId;

    const contractType = await getContractType(marketItem.nftContract);
    await markTradeOffersToDecline({
      userWalletId: seller,
      marketItemId,
      reason: `The ${contractType} owner has been changed`,
      transaction,
    });

    await marketItem.update({
      buyer,
      soldAt: now,
      canceledAt: null,
      assignmentType: MarketplaceAssignmentType.PurchaseMarketItem,
      assignmentStatus: AssignmentStatus.Success,
      syncedAt: null,
    }, {
      transaction,
    });

    const tradeActivity = await TradeActivity.create({
      id: marketItemId,
      tradeOfferId: null,
      nftContract: marketItem.nftContract,
      tokenId,
      seller,
      buyer,
      price,
      marketFeePercent,
      timestamp: now,
    }, {
      transaction,
    });

    switch (contractType) {
      case ContractType.Chicken:
        await Chicken.update({
          lastActiveMarketItemId: null,
          lastTradeActivityId: tradeActivity.id,
        }, {
          where: {
            id: tokenId,
          },
          transaction,
        });

        await MarketplaceChickenSyncService.sharedInstance().syncChickenClothingAfterTransfer({
          tokenId,
          from: seller,
        }, transaction);
        break;

      default:
        break;
    }

    await Transaction.create({
      fromAddress: buyer,
      toAddress: seller,
      type: TransactionType.Out,
      transactionHash,
      status: paidStatus,
      associatedObjectType: 'marketItem',
      associatedObjectId: `${marketItemId}`,
      amount: NP.strip(price * (100 - marketFeePercent) / 100),
      tokenId,
      category: TransactionCategory.MarketplacePurchase,
    }, {
      transaction,
    });

    if (marketFeePercent) {
      await Transaction.create({
        fromAddress: buyer,
        toAddress: marketFeeRecipient,
        type: TransactionType.In,
        transactionHash,
        status: paidStatus,
        associatedObjectType: 'marketItem',
        associatedObjectId: `${marketItemId}`,
        amount: NP.strip(price * marketFeePercent / 100),
        category: TransactionCategory.MarketplacePurchaseFee,
      }, {
        transaction,
      });
    }

    await updateMarketplaceAssignment({
      marketplaceAssignment,
      status: AssignmentStatus.Success,
      paidStatus,
      transaction,
    });
  });
};

export const purchaseMarketItemWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    transactionHash,
  } = marketplaceAssignment;

  log.info({
    func: 'purchaseMarketItemWorker',
    userWalletId,
    marketItemId,
    transactionHash,
  });

  if (!marketplaceAssignment.nonce && transactionHash) {
    await sleep(1000);

    const transaction = await getTransactionByHash(transactionHash);
    const nonce = transaction ? Number(transaction.nonce) : undefined;
    nonce && await marketplaceAssignment.update({
      nonce,
    });
  }

  const paidStatus = await checkMarketplaceTransaction(marketplaceAssignment);
  await MarketItem.sequelize.transaction(async (t) => afterPurchaseMarketItem(marketplaceAssignment, paidStatus, t));
};

export const afterMakeOffer = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus,
  transactionHash,
  txHashes,
  syncedAt,
  transaction,
}: {
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  syncedAt?: Date,
  transaction: Sequelize.Transaction,
}) => {
  const { tradeOfferId } = marketplaceAssignment;
  const tradeOffer = await TradeOffer.unscoped().findByPk(tradeOfferId, { transaction });
  if (!tradeOffer) {
    return;
  }

  const { tokensAttached } = tradeOffer;
  if (tokensAttached?.length) {
    for (const attachedTokenId of tokensAttached) {
      await TokenTradeOffer.create({
        nftContract: tradeOffer.nftContract,
        tokenId: attachedTokenId,
        tradeOfferId,
      }, {
        transaction,
      });
    }
  }

  await tradeOffer.update({
    assignmentType: MarketplaceAssignmentType.MakeOffer,
    assignmentStatus: AssignmentStatus.Success,
    soldAt: null,
    canceledAt: null,
    declinedAt: null,
    syncedAt,
  }, {
    transaction,
  });

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const makeOfferWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    tradeOfferId,
    nftContract,
    price,
    tokensAttached,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    makeOffer(userWalletId, tradeOfferId, marketItemId, nftContract, price, tokensAttached, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'makeOfferWorker',
          userWalletId,
          marketItemId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `makeOfferWorker On txHash For Market Item ${marketItemId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'makeOfferWorker',
          userWalletId,
          marketItemId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `makeOfferWorker On receipt For Market Item ${marketItemId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'makeOfferWorker',
            userWalletId,
            marketItemId,
            tradeOfferId,
            nftContract,
            price,
            tokensAttached,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `makeOfferWorker/getSuccessfulTransactionHashAndReceipt Error For MarketItem ${marketItemId}`);

          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2) => {
          log.error({
            func: 'makeOfferWorker',
            userWalletId,
            marketItemId,
            tradeOfferId,
            nftContract,
            price,
            tokensAttached,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `makeOfferWorker/isMarketplaceContractSuccess Error For MarketItem ${marketItemId}`);
        });

        log.error({
          func: 'makeOfferWorker',
          userWalletId,
          marketItemId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `makeOfferWorker On Error For MarketItem ${marketItemId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => {
    await MarketplaceAssignment.sequelize.transaction(async (t) => afterMakeOffer(marketplaceAssignment, {
      paidStatus,
      transactionHash,
      txHashes,
      transaction: t,
    }));
  });
};

export const afterEditOffer = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus,
  transactionHash,
  txHashes,
  syncedAt,
  transaction,
}: {
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  syncedAt?: Date,
  transaction: Sequelize.Transaction,
}) => {
  const { tradeOfferId } = marketplaceAssignment;
  const tradeOffer = await TradeOffer.findByPk(tradeOfferId);
  if (!tradeOffer) {
    return;
  }

  const {
    price,
    nftContract,
    tokensAttached,
  } = marketplaceAssignment;

  if (!_.isEqual(tokensAttached || [], tradeOffer.tokensAttached || [])) {
    await TokenTradeOffer.destroy({
      where: {
        tradeOfferId,
      },
      transaction,
    });

    for (const attachedTokenId of (tokensAttached || [])) {
      await TokenTradeOffer.create({
        nftContract,
        tokenId: attachedTokenId,
        tradeOfferId,
      }, {
        transaction,
      });
    }
  }

  await tradeOffer.update({
    price,
    nftContract,
    tokensAttached,
    assignmentType: MarketplaceAssignmentType.EditOffer,
    assignmentStatus: AssignmentStatus.Success,
    soldAt: null,
    canceledAt: null,
    declinedAt: null,
    syncedAt,
  }, {
    transaction,
  });

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const editOfferWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    tradeOfferId,
    nftContract,
    price,
    tokensAttached,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    editOffer(userWalletId, tradeOfferId, nftContract, price, tokensAttached, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'editOfferWorker',
          userWalletId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `editOfferWorker On txHash For Trade Offer ${tradeOfferId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'editOfferWorker',
          userWalletId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `editOfferWorker On receipt For Trade Offer ${tradeOfferId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'editOfferWorker',
            userWalletId,
            tradeOfferId,
            nftContract,
            price,
            tokensAttached,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `editOfferWorker/getSuccessfulTransactionHashAndReceipt Error Trade Offer ${tradeOfferId}`);

          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2) => {
          log.error({
            func: 'editOfferWorker',
            userWalletId,
            tradeOfferId,
            nftContract,
            price,
            tokensAttached,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `editOfferWorker/isMarketplaceContractSuccess Error For Trade Offer ${tradeOfferId}`);
        });

        log.error({
          func: 'editOfferWorker',
          userWalletId,
          tradeOfferId,
          nftContract,
          price,
          tokensAttached,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `editOfferWorker On Error For Trade Offer ${tradeOfferId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => MarketplaceAssignment.sequelize.transaction(async (t) => afterEditOffer(marketplaceAssignment, {
    paidStatus,
    transactionHash,
    txHashes,
    transaction: t,
  })));
};

export const afterFulfillOffer = async (marketplaceAssignment: MarketplaceAssignment, paidStatus: TransactionPaidStatus, transaction: Sequelize.Transaction) => {
  const {
    userWalletId,
    tradeOfferId,
    marketItemId,
    transactionHash,
  } = marketplaceAssignment;

  const marketFeePercent = await getMarketFeePercent();
  const marketFeeRecipient = await getMarketFeeRecipient();

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => {
    const tradeOffer = await TradeOffer.findByPk(tradeOfferId);
    if (!tradeOffer) {
      throw new Error('TradeOffer not found');
    }

    const {
      offerMaker, price, tokensAttached,
    } = tradeOffer;

    const marketItem = await MarketItem.findByPk(marketItemId);
    if (!marketItem) {
      throw new Error('MarketItem not found');
    }

    const now = moment.utc().toDate();
    const { seller, tokenId } = marketItem;
    const buyer = offerMaker;

    const contractType = await getContractType(marketItem.nftContract);
    await markTradeOffersToDecline({
      userWalletId: seller,
      marketItemId,
      tradeOfferIdsToExclude: [tradeOfferId],
      reason: `The ${contractType} owner has been changed`,
      transaction,
    });

    await marketItem.update({
      buyer,
      soldAt: now,
      canceledAt: null,
      syncedAt: null,
    }, {
      transaction,
    });

    await tradeOffer.update({
      fulfilledAt: now,
      canceledAt: null,
      declinedAt: null,
      assignmentType: MarketplaceAssignmentType.FulfillOffer,
      assignmentStatus: AssignmentStatus.Success,
      syncedAt: null,
    }, {
      transaction,
    });

    const tradeActivity = await TradeActivity.create({
      id: marketItemId,
      tradeOfferId,
      nftContract: marketItem.nftContract,
      tokenId,
      seller,
      buyer,
      price,
      offeredNftContract: tradeOffer.nftContract,
      tokensAttached,
      marketFeePercent,
      timestamp: now,
    }, {
      transaction,
    });

    switch (contractType) {
      case ContractType.Chicken:
        await Chicken.update({
          lastActiveMarketItemId: null,
          lastTradeActivityId: tradeActivity.id,
        }, {
          where: {
            id: tokenId,
          },
          transaction,
        });

        if (tokensAttached?.length) {
          for (const attachedTokenId of tokensAttached) {
            await TokenTradeActivity.create({
              nftContract: tradeOffer.nftContract,
              tokenId: attachedTokenId,
              tradeActivityId: tradeActivity.id,
            }, {
              transaction,
            });
          }
        }

        await MarketplaceChickenSyncService.sharedInstance().syncChickenClothingAfterTransfer({
          tokenId,
          from: seller,
        }, transaction);
        break;

      default:
        break;
    }

    await Transaction.create({
      fromAddress: buyer,
      toAddress: seller,
      type: TransactionType.Out,
      transactionHash,
      status: paidStatus,
      associatedObjectType: 'tradeOffer',
      associatedObjectId: `${tradeOfferId}`,
      amount: NP.strip(price * (100 - marketFeePercent) / 100),
      tokenId,
      category: TransactionCategory.MarketplaceFulfillOffer,
    }, {
      transaction,
    });

    if (marketFeePercent) {
      await Transaction.create({
        fromAddress: buyer,
        toAddress: marketFeeRecipient,
        type: TransactionType.In,
        transactionHash,
        status: paidStatus,
        associatedObjectType: 'tradeOffer',
        associatedObjectId: `${tradeOfferId}`,
        amount: NP.strip(price * marketFeePercent / 100),
        category: TransactionCategory.MarketplaceFulfillOfferFee,
      }, {
        transaction,
      });
    }

    await updateMarketplaceAssignment({
      marketplaceAssignment,
      status: AssignmentStatus.Success,
      paidStatus,
      transaction,
    });
  });
};

export const fulfillOfferWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    tradeOfferId,
    marketItemId,
    transactionHash,
  } = marketplaceAssignment;

  log.info({
    func: 'fulfillOfferWorker',
    userWalletId,
    tradeOfferId,
    marketItemId,
    transactionHash,
  });

  if (!marketplaceAssignment.nonce && transactionHash) {
    await sleep(1000);

    const transaction = await getTransactionByHash(transactionHash);
    const nonce = transaction ? Number(transaction.nonce) : undefined;
    await marketplaceAssignment.update({
      nonce,
    });
  }

  const paidStatus = await checkMarketplaceTransaction(marketplaceAssignment);
  await MarketItem.sequelize.transaction(async (t) => afterFulfillOffer(marketplaceAssignment, paidStatus, t));
};

export const afterCancelOrDeclineOffer = async (marketplaceAssignment: MarketplaceAssignment, {
  paidStatus,
  transactionHash,
  txHashes,
  reason,
  canceledAt,
  declinedAt,
  syncedAt,
  transaction,
}: {
  paidStatus: TransactionPaidStatus,
  transactionHash?: string,
  txHashes?: string[],
  reason?: string,
  canceledAt?: Date,
  declinedAt?: Date,
  syncedAt?: Date,
  transaction: Sequelize.Transaction,
}) => {
  const {
    userWalletId,
    marketItemId,
    tradeOfferId,
  } = marketplaceAssignment;

  const tradeOffer = await TradeOffer.scope('active').findByPk(tradeOfferId);
  if (!tradeOffer) {
    return;
  }

  const { offerMaker } = tradeOffer;
  const now = moment.utc().toDate();

  if (offerMaker.toLowerCase() === userWalletId.toLowerCase()) {
    await tradeOffer.update({
      assignmentStatus: AssignmentStatus.Success,
      canceledAt: canceledAt || now,
      soldAt: null,
      declinedAt: null,
      syncedAt,
    }, {
      transaction,
    });
  } else {
    const marketItem = await MarketItem.findByPk(marketItemId);
    const contractType = await getContractType(marketItem.nftContract);

    await tradeOffer.update({
      reason: reason || `Declined by the ${contractType} owner`,
      assignmentType: MarketplaceAssignmentType.CancelOrDeclineOffer,
      assignmentStatus: AssignmentStatus.Success,
      declinedAt: declinedAt || now,
      canceledAt: null,
      syncedAt,
    }, {
      transaction,
    });
  }

  await updateMarketplaceAssignment({
    marketplaceAssignment,
    status: AssignmentStatus.Success,
    paidStatus,
    transactionHash,
    txHashes,
    transaction,
  });
};

const cancelOrDeclineOfferWorker = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    userWalletId,
    marketItemId,
    tradeOfferId,
    signature,
    data,
  } = marketplaceAssignment;

  const txHashes: string[] = [];
  let transactionHash: string = null;
  let paidStatus = TransactionPaidStatus.Paid;

  await new Promise((resolve, reject) => {
    cancelOrDeclineOffer(userWalletId, tradeOfferId, signature, data, {
      onTx: (txHash) => {
        transactionHash = txHash;
        txHashes.push(transactionHash);

        log.info({
          func: 'cancelOrDeclineOfferWorker',
          userWalletId,
          tradeOfferId,
          signature,
          data,
          transactionHash,
          txHashes,
        }, `cancelOrDeclineOfferWorker On txHash For Trade Offer ${tradeOfferId}`);
      },
      onReceipt: async (receipt) => {
        log.info({
          func: 'cancelOrDeclineOfferWorker',
          userWalletId,
          tradeOfferId,
          signature,
          data,
          receipt,
          transactionHash,
          txHashes,
        }, `cancelOrDeclineOfferWorker On receipt For Trade Offer ${tradeOfferId}`);

        resolve(receipt);
      },
      onError: async (err) => {
        await sleep(6000);
        // catch error and return undefined
        const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
          log.error({
            func: 'cancelOrDeclineOfferWorker',
            userWalletId,
            tradeOfferId,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `cancelOrDeclineOfferWorker/getSuccessfulTransactionHashAndReceipt Error Trade Offer ${tradeOfferId}`);

          return null;
        });

        if (successfulTransaction?.txHash) {
          transactionHash = successfulTransaction.txHash;
        }

        // catch error and return undefined
        const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2) => {
          log.error({
            func: 'cancelOrDeclineOfferWorker',
            userWalletId,
            tradeOfferId,
            signature,
            data,
            transactionHash,
            txHashes,
            err: err2,
          }, `cancelOrDeclineOfferWorker/isMarketplaceContractSuccess Error For Trade Offer ${tradeOfferId}`);
        });

        log.error({
          func: 'cancelOrDeclineOfferWorker',
          userWalletId,
          tradeOfferId,
          signature,
          data,
          transactionHash,
          txHashes,
          successfulTransaction,
          isContractSuccess,
          err,
        }, `cancelOrDeclineOfferWorker On Error For Trade Offer ${tradeOfferId}`);

        let errorMsg = err.message;

        if (isContractSuccess || successfulTransaction) {
        // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
        // sometimes the previous transaction is mined while we are generating new one
        // so new one fails with the `Signer and signature do not match` error
        // in that case, we have to mark the transaction as completed because it's actually a successful transaction
          paidStatus = TransactionPaidStatus.Paid;

          resolve(successfulTransaction?.receipt);
          return;
        } if (errorMsg?.includes('Transaction was not mined within')) {
          paidStatus = TransactionPaidStatus.Postponed;

          resolve(null);
          return;
        }

        if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
          errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
        }

        reject(new ContractError(errorMsg, {
          transactionHash,
          txHashes,
        }));
      },
    });
  });

  await redisLock([
    `${config.lock.marketplace}/${userWalletId}`,
    `${config.lock.marketplace}/${marketItemId}`,
  ], 30 * 1000, async () => TradeOffer.sequelize.transaction(async (t) => afterCancelOrDeclineOffer(marketplaceAssignment, {
    paidStatus, transactionHash, txHashes, transaction: t,
  })));
};

export const replaceTradePreference = async ({
  userWalletId,
  nftContract,
  tokenId,
  preference,
  transaction,
}: {
  userWalletId: string,
  nftContract: string,
  tokenId: number,
  preference: any,
  transaction: Sequelize.Transaction,
}) => {
  const tradePreference = await TradePreference.findOne({
    where: {
      userWalletId,
      nftContract,
      tokenId: tokenId || null,
    },
  });

  if (tradePreference) {
    return tradePreference.update({
      preference,
    }, { transaction });
  }

  const newTradePreference = await TradePreference.create({
    userWalletId,
    nftContract,
    tokenId,
    preference,
  }, {
    transaction,
  });

  const where: Sequelize.WhereOptions = {
    nftContract,
    seller: userWalletId,
  };

  if (tokenId) {
    where.tokenId = tokenId;
    where.tradeType = MarketplaceTradeType.CustomPreference;
  } else {
    where.tradeType = MarketplaceTradeType.Preference;
  }

  await MarketItem.update({
    tradePreferenceId: newTradePreference.id,
  }, {
    where,
    transaction,
  });

  return newTradePreference;
};

export const handleMarketplaceAssignments = async (job: Job) => {
  let marketplaceAssignment: MarketplaceAssignment = null;
  try {
    await job.progress(0);

    const isDeployingSetting = await isDeploying();
    if (isDeployingSetting) {
      await job.progress(100);
      await job.log('Deployment is in progress, postpone marketplace assignments');

      log.info({
        func: 'handleMarketplaceAssignments',
      }, 'Deployment is in progress, postpone marketplace assignments');

      return;
    }

    const { marketplaceAssignmentId } = job.data;
    marketplaceAssignment = marketplaceAssignmentId && await MarketplaceAssignment.findByPk(marketplaceAssignmentId);
    if (!marketplaceAssignment) {
      throw new Error(`MarketplaceAssignment not found for ${marketplaceAssignmentId}`);
    }

    const {
      type,
      userWalletId,
      marketItemId,
      tradeOfferId,
      signature,
      status,
      data,
    } = marketplaceAssignment;

    log.info({
      func: 'handleMarketplaceAssignments',
      type,
      userWalletId,
      marketplaceAssignmentId,
      marketItemId,
      tradeOfferId,
      signature,
      status,
      data,
    }, `Start ${type} With Assignment ${marketplaceAssignmentId}`);

    if (status !== AssignmentStatus.Pending) {
      log.warn({
        func: 'handleMarketplaceAssignments',
        type,
        userWalletId,
        marketplaceAssignmentId,
        marketItemId,
        tradeOfferId,
        signature,
        status,
        data,
      }, `Already ${type} With Assignment ${marketplaceAssignmentId}`);

      return;
    }

    switch (type) {
      case MarketplaceAssignmentType.CreateMarketItem:
        await createMarketItemWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.EditMarketItem:
        await editMarketItemWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.CancelMarketItem:
        await cancelMarketItemWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.PurchaseMarketItem:
        await purchaseMarketItemWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.MakeOffer:
        await makeOfferWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.EditOffer:
        await editOfferWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.FulfillOffer:
        await fulfillOfferWorker(marketplaceAssignment);
        break;

      case MarketplaceAssignmentType.CancelOrDeclineOffer:
        await cancelOrDeclineOfferWorker(marketplaceAssignment);
        break;

      default:
        throw new Error(`Invalid type ${type}`);
    }

    await job.progress(100);

    log.info({
      func: 'handleMarketplaceAssignments',
      type,
      userWalletId,
      marketplaceAssignmentId,
      marketItemId,
      tradeOfferId,
      signature,
      status,
      data,
    }, `Finish ${type} With Assignment ${marketplaceAssignmentId}`);
  } catch (err: any) {
    log.error({
      func: 'handleMarketplaceAssignments',
      marketplaceAssignmentId: job?.data?.marketplaceAssignmentId,
      err,
    }, 'handleMarketplaceAssignments Error');

    if (marketplaceAssignment) {
      const {
        userWalletId, type, marketItemId, tradeOfferId,
      } = marketplaceAssignment;

      await redisLock([
        `${config.lock.marketplace}/${userWalletId}`,
        `${config.lock.marketplace}/${marketItemId}`,
      ], 30 * 1000, async () => {
        await MarketplaceAssignment.sequelize.transaction(async (t) => {
          const marketItemAssignmentTypes = [
            MarketplaceAssignmentType.CreateMarketItem,
            MarketplaceAssignmentType.EditMarketItem,
            MarketplaceAssignmentType.PurchaseMarketItem,
            MarketplaceAssignmentType.CancelMarketItem,
          ];
          const tradeOfferAssignmentTypes = [
            MarketplaceAssignmentType.MakeOffer,
            MarketplaceAssignmentType.EditOffer,
            MarketplaceAssignmentType.FulfillOffer,
            MarketplaceAssignmentType.CancelOrDeclineOffer,
          ];

          if (marketItemAssignmentTypes.includes(type)) {
            await MarketItem.unscoped().update({
              assignmentStatus: AssignmentStatus.Error,
            }, {
              where: {
                id: marketItemId,
              },
              transaction: t,
            });
          } else if (tradeOfferAssignmentTypes.includes(type)) {
            await TradeOffer.unscoped().update({
              assignmentStatus: AssignmentStatus.Error,
            }, {
              where: {
                id: tradeOfferId,
              },
              transaction: t,
            });
          }

          await updateMarketplaceAssignment({
            marketplaceAssignment,
            status: AssignmentStatus.Error,
            paidStatus: TransactionPaidStatus.Error,
            errorMsg: err.message,
            transactionHash: err.data?.transactionHash,
            txHashes: err.data?.txHashes,
            transaction: t,
          });
        });
      });
    }

    await job.log(`handleMarketplaceAssignments Error ${err}`);
  }
};

const autoDeclineTradeOffers = async (job: Job) => {
  try {
    await job.progress(0);

    const marketplaceAssignments = await MarketplaceAssignment.findAll({
      where: {
        type: MarketplaceAssignmentType.AutoDeclineOffer,
        status: AssignmentStatus.Pending,
      },
      include: [{
        model: TradeOffer.unscoped(),
        where: {
          [Op.not]: {
            assignmentType: MarketplaceAssignmentType.MakeOffer,
            assignmentStatus: [AssignmentStatus.Pending, AssignmentStatus.Error],
          },
          canceledAt: null,
          declinedAt: null,
          fulfilledAt: null,
        },
      }],
      order: [['id', 'ASC']],
      limit: config.MARKETPLACE_SYNC_ITEM_LIMIT,
    });

    const marketplaceAssignmentIds = marketplaceAssignments.map((ma) => ma.id);
    const tradeOfferIdsToDecline = marketplaceAssignments.map((ma) => ma.tradeOfferId);

    await job.update({
      marketplaceAssignmentIdsToDecline: marketplaceAssignmentIds,
      tradeOfferIdsToDecline,
    });

    if (marketplaceAssignments.length === 0) {
      await job.progress(100);

      return;
    }

    log.info({
      func: 'autoDeclineTradeOffers',
      marketplaceAssignmentIds,
      tradeOfferIdsToDecline,
    }, 'Start autoDeclineTradeOffers');

    const gasLimit = config.BICONOMY_CUSTOM_GAS_LIMIT + config.BICONOMY_CUSTOM_GAS_LIMIT * (tradeOfferIdsToDecline.length - 1) * config.BICONOMY_CUSTOM_GAS_LIMIT_FACTOR_FOR_LOOP;
    const txHashes: string[] = [];
    let transactionHash: string = null;
    let paidStatus = TransactionPaidStatus.Paid;

    await new Promise((resolve, reject) => {
      declineMultipleOffers(tradeOfferIdsToDecline, gasLimit, {
        onTx: (txHash) => {
          transactionHash = txHash;
          txHashes.push(transactionHash);

          log.info({
            func: 'autoDeclineTradeOffers',
            tradeOfferIdsToDecline,
            gasLimit,
            transactionHash,
            txHashes,
          }, `autoDeclineTradeOffers On txHash For Trade Offers ${tradeOfferIdsToDecline}`);
        },
        onReceipt: async (receipt) => {
          log.info({
            func: 'autoDeclineTradeOffers',
            tradeOfferIdsToDecline,
            gasLimit,
            receipt,
            transactionHash,
            txHashes,
          }, `autoDeclineTradeOffers On receipt For Trade Offers ${tradeOfferIdsToDecline}`);

          resolve(receipt);
        },
        onError: async (err) => {
          await sleep(6000);
          // catch error and return undefined
          const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
            log.error({
              func: 'autoDeclineTradeOffers',
              tradeOfferIdsToDecline,
              gasLimit,
              transactionHash,
              txHashes,
              err: err2,
            }, `autoDeclineTradeOffers/getSuccessfulTransactionHashAndReceipt Error For Trade Offers ${tradeOfferIdsToDecline}`);

            return null;
          });

          if (successfulTransaction?.txHash) {
            transactionHash = successfulTransaction.txHash;
          }

          // catch error and return undefined
          const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignments[0]).catch((err2) => {
            log.error({
              func: 'autoDeclineTradeOffers',
              tradeOfferIdsToDecline,
              gasLimit,
              transactionHash,
              txHashes,
              err: err2,
            }, `autoDeclineTradeOffers/isMarketplaceContractSuccess Error For Trade Offers ${tradeOfferIdsToDecline}`);
          });

          log.error({
            func: 'autoDeclineTradeOffers',
            tradeOfferIdsToDecline,
            gasLimit,
            transactionHash,
            txHashes,
            successfulTransaction,
            isContractSuccess,
            err,
          }, `autoDeclineTradeOffers On Error For Trade Offer ${tradeOfferIdsToDecline}`);

          let errorMsg = err.message;

          if (isContractSuccess || successfulTransaction) {
          // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
          // sometimes the previous transaction is mined while we are generating new one
          // so new one fails with the `Signer and signature do not match` error
          // in that case, we have to mark the transaction as completed because it's actually a successful transaction
            paidStatus = TransactionPaidStatus.Paid;

            resolve(successfulTransaction?.receipt);
            return;
          }

          if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
            errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
          }

          reject(new ContractError(errorMsg, {
            transactionHash,
            txHashes,
          }));
        },
      });
    });

    const lockKeys: string[] = [];
    marketplaceAssignments.forEach((ma) => {
      const lockKey = `${config.lock.marketplace}/${ma.tradeOffer.marketItemId}`;
      if (!lockKeys.includes(lockKey)) {
        lockKeys.push(lockKey);
      }
    });

    await redisLock(lockKeys, 30 * 1000, async () => {
      for (let i = 0; i < marketplaceAssignments.length; i += 1) {
        const marketplaceAssignment = marketplaceAssignments[i];

        // eslint-disable-next-line no-loop-func
        await TradeOffer.sequelize.transaction(async (t) => afterCancelOrDeclineOffer(marketplaceAssignment, {
          paidStatus,
          transactionHash,
          txHashes,
          reason: marketplaceAssignment?.data?.reason,
          transaction: t,
        }));
      }
    });

    // add some delay to prevent 'signer and signature mismatch' error
    await sleep(6000);

    log.info({
      func: 'autoDeclineTradeOffers',
      marketplaceAssignmentIds,
      tradeOfferIdsToDecline,
    }, 'Finish autoDeclineTradeOffers');
  } catch (err) {
    log.error({
      func: 'autoDeclineTradeOffers',
      err,
    }, 'autoDeclineTradeOffers Error');

    await job.log(`autoDeclineTradeOffers Error ${err}`);

    throw err;
  }
};

const autoCancelMarketItems = async (job: Job) => {
  try {
    await job.progress(0);

    const marketplaceAssignments = await MarketplaceAssignment.findAll({
      where: {
        type: MarketplaceAssignmentType.AutoCancelMarketItem,
        status: AssignmentStatus.Pending,
      },
      include: [{
        model: MarketItem.unscoped(),
        where: {
          [Op.not]: {
            assignmentType: MarketplaceAssignmentType.CreateMarketItem,
            assignmentStatus: [AssignmentStatus.Pending, AssignmentStatus.Error],
          },
          canceledAt: null,
          soldAt: null,
        },
      }],
      order: [['id', 'ASC']],
      limit: config.MARKETPLACE_SYNC_ITEM_LIMIT,
    });

    const marketplaceAssignmentIds = marketplaceAssignments.map((ma) => ma.id);
    const marketItemIdsToCancel = marketplaceAssignments.map((ma) => ma.marketItemId);

    await job.update({
      marketplaceAssignmentIdsToCancel: marketplaceAssignmentIds,
      marketItemIdsToCancel,
    });

    if (marketplaceAssignments.length === 0) {
      await job.progress(100);

      return;
    }

    log.info({
      func: 'autoCancelMarketItems',
      marketplaceAssignmentIds,
      marketItemIdsToCancel,
    }, 'Start autoCancelMarketItems');

    const gasLimit = config.BICONOMY_CUSTOM_GAS_LIMIT + config.BICONOMY_CUSTOM_GAS_LIMIT * (marketItemIdsToCancel.length - 1) * config.BICONOMY_CUSTOM_GAS_LIMIT_FACTOR_FOR_LOOP;
    const txHashes: string[] = [];
    let transactionHash: string = null;
    let paidStatus = TransactionPaidStatus.Paid;

    await new Promise((resolve, reject) => {
      cancelMultipleMarketItems(marketItemIdsToCancel, gasLimit, {
        onTx: (txHash) => {
          transactionHash = txHash;
          txHashes.push(transactionHash);

          log.info({
            func: 'autoCancelMarketItems',
            marketItemIdsToCancel,
            gasLimit,
            transactionHash,
            txHashes,
          }, `autoCancelMarketItems On txHash For Market Items ${marketItemIdsToCancel}`);
        },
        onReceipt: async (receipt) => {
          log.info({
            func: 'autoCancelMarketItems',
            marketItemIdsToCancel,
            gasLimit,
            receipt,
            transactionHash,
            txHashes,
          }, `autoCancelMarketItems On receipt For Market Items ${marketItemIdsToCancel}`);

          resolve(receipt);
        },
        onError: async (err) => {
          await sleep(6000);
          // catch error and return undefined
          const successfulTransaction = await getSuccessfulTransactionHashAndReceipt(txHashes).catch((err2) => {
            log.error({
              func: 'autoCancelMarketItems',
              marketItemIdsToCancel,
              gasLimit,
              transactionHash,
              txHashes,
              err: err2,
            }, `autoCancelMarketItems/getSuccessfulTransactionHashAndReceipt Error For Market Items ${marketItemIdsToCancel}`);

            return null;
          });

          if (successfulTransaction?.txHash) {
            transactionHash = successfulTransaction.txHash;
          }

          // catch error and return undefined
          const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignments[0]).catch((err2) => {
            log.error({
              func: 'autoCancelMarketItems',
              marketItemIdsToCancel,
              gasLimit,
              transactionHash,
              txHashes,
              err: err2,
            }, `autoCancelMarketItems/isMarketplaceContractSuccess Error For Market Items ${marketItemIdsToCancel}`);
          });

          log.error({
            func: 'autoCancelMarketItems',
            marketItemIdsToCancel,
            gasLimit,
            transactionHash,
            txHashes,
            successfulTransaction,
            isContractSuccess,
            err,
          }, `autoCancelMarketItems On Error For Market Items ${marketItemIdsToCancel}`);

          let errorMsg = err.message;

          if (isContractSuccess || successfulTransaction) {
          // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
          // sometimes the previous transaction is mined while we are generating new one
          // so new one fails with the `Signer and signature do not match` error
          // in that case, we have to mark the transaction as completed because it's actually a successful transaction
            paidStatus = TransactionPaidStatus.Paid;

            resolve(successfulTransaction?.receipt);
            return;
          }

          if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
            errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
          }

          reject(new ContractError(errorMsg, {
            transactionHash,
            txHashes,
          }));
        },
      });
    });

    const lockKeys: string[] = [];
    marketplaceAssignments.forEach((ma) => {
      const lockKey = `${config.lock.marketplace}/${ma.marketItemId}`;
      if (!lockKeys.includes(lockKey)) {
        lockKeys.push(lockKey);
      }
    });

    for (let i = 0; i < marketplaceAssignments.length; i += 1) {
      const marketplaceAssignment = marketplaceAssignments[i];
      await redisLock(
        `${config.lock.marketplace}/${marketplaceAssignment.marketItemId}`,
        30 * 1000,
        // eslint-disable-next-line no-loop-func
        async () => MarketItem.sequelize.transaction(async (t) => afterCancelMarketItem(marketplaceAssignment, {
          paidStatus, transactionHash, txHashes, transaction: t,
        })),
      );

      await job.progress(((i + 1) / marketplaceAssignments.length * 100).toFixed(2));
    }

    // add some delay to prevent 'signer and signature mismatch' error
    await sleep(6000);

    log.info({
      func: 'autoCancelMarketItems',
      marketplaceAssignmentIds,
      marketItemIdsToCancel,
    }, 'Finish autoCancelMarketItems');
  } catch (err) {
    log.error({
      func: 'autoCancelMarketItems',
      err,
    }, 'autoCancelMarketItems Error');

    await job.log(`autoCancelMarketItems Error ${err}`);

    throw err;
  }
};

export const handleMarketplaceAdminJobs = async (job: Job) => {
  // handle all marketplace contract calls done by admin wallet in a single place, otherwise it will get the 'signer and signature mismatch' error
  try {
    await job.progress(0);

    const isDeployingSetting = await isDeploying();
    if (isDeployingSetting) {
      await job.progress(100);
      await job.log('Deployment is in progress, postpone handleMarketplaceAdminJobs');

      log.info({
        func: 'handleMarketplaceAdminJobs',
      }, 'Deployment is in progress, postpone handleMarketplaceAdminJobs');

      return;
    }

    await autoCancelMarketItems(job);
    await autoDeclineTradeOffers(job);

    await job.progress(100);
  } catch (err) {
    // Do not mark to fail so it retries after some delay
    log.error({
      func: 'handleMarketplaceAdminJobs',
      err,
    }, 'handleMarketplaceAdminJobs Error');

    await job.log(`handleMarketplaceAdminJobs Error ${err}`);
  }
};

export const subscribeMarketplacePendingTransactions = async () => {
  // Monitor all pending transactions and record new transaction hash when it's replaced due to speed up or replace on metamask
  const marketplaceContract = await getMarketplaceContract();

  subscribeAlchemy({
    method: AlchemySubscription.PENDING_TRANSACTIONS,
    toAddress: marketplaceContract.options.address,
  }, async (transaction: any) => {
    try {
      const {
        from, hash: transactionHash,
      } = transaction;
      const nonce = Number(transaction.nonce);

      log.info({
        func: 'subscribeMarketplacePendingTransactions',
        transactionHash,
        transaction,
        nonce,
      });

      const marketplaceAssignment = await MarketplaceAssignment.findOne({
        where: {
          userWalletId: from,
          nonce,
          type: [MarketplaceAssignmentType.PurchaseMarketItem, MarketplaceAssignmentType.FulfillOffer],
        },
      });
      if (!marketplaceAssignment) {
        return;
      }

      const txHashes = marketplaceAssignment.toJSON().txHashes || [];
      // Web3.utils.toChecksumAddress works only for wallet addresses, not working for transaction hashes
      const isNewHash = !txHashes.find((txHash: string) => txHash.toLowerCase() === transactionHash.toLowerCase());
      if (isNewHash) {
        await marketplaceAssignment.update({
          transactionHash,
          txHashes: [
            ...txHashes,
            transactionHash,
          ],
        });

        log.info({
          func: 'subscribeMarketplacePendingTransactions',
          transactionHash,
        }, 'Update transaction hash');
      }
    } catch (err) {
      log.error({
        func: 'subscribeMarketplacePendingTransactions',
        transaction,
        err,
      });
    }
  });
};

import { MarketplaceChickenSyncService } from './marketplaceChickenSyncService';
