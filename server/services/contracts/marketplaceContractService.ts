import Web3 from 'web3';
import NP from 'number-precision';
import * as moment from 'moment-timezone';
import * as sigUtil from '@metamask/eth-sig-util';

import config from '../../config';
import { sleep, log } from '../../utils';
import {
  toChecksumAddress,
  getBatchNonce,
  buildForwardTxRequest,
  getDomainSeperator,
  executeMetaTransaction,
  getMarketplaceContract,
  getContractFromAddress,
  getPolygonWeb3,
  getGasPrice,
  getTransactionReceiptMined,
  getMarketplaceAdminSignerAddress,
  getDataToSignForEIP712,
  fromContractTimestampToDate,
} from './web3Service';
import { exponentialBackOff } from '../../utils/exponentialBackoff';

// Types
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { MarketplaceAssignmentType } from '../../types/marketplace/marketplaceAssignmentType';
import { ContractMarketItem } from '../../types/marketplace/contractMarketItem';
import { ContractTradeOffer } from '../../types/marketplace/contractTradeOffer';
import { ContractReleasedTrade } from '../../types/marketplace/contractReleasedTrade';

// Errors
import ContractError from '../../errors/contractError';
import { isErrorRequireSameSignature, isErrorRequireRetry } from '../../utils/error';

// Models
import { MarketplaceAssignment } from '../../sequelize/models/MarketplaceAssignment';

export const createMarketItem = async (
  userWalletId: string,
  marketItemId: number,
  nftContract: string,
  tokenId: number,
  price: number,
  minimum: number,
  tradeType: number,
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const priceWei = Web3.utils.toWei(price.toString(), 'ether');
    const minimumWei = Web3.utils.toWei(minimum.toString(), 'ether');
    const functionSignature = marketplaceContract.methods.createMarketItem(
      marketItemId,
      nftContract,
      tokenId,
      priceWei,
      minimumWei,
      tradeType,
    ).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_CREATE_MARKET_ITEM_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'createMarketItem',
        userWalletId,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        signature,
        receipt,
      }, 'Create Market Item Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'createMarketItem',
        userWalletId,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        signature,
      }, 'Retry Create Market Item With The Same Signature');

      await sleep(5000);

      await createMarketItem(
        userWalletId,
        marketItemId,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const editMarketItem = async (
  userWalletId: string,
  marketItemId: number,
  price: number,
  minimum: number,
  tradeType: number,
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const priceWei = Web3.utils.toWei(price.toString(), 'ether');
    const minimumWei = Web3.utils.toWei(minimum.toString(), 'ether');
    const functionSignature = marketplaceContract.methods.editMarketItem(marketItemId, priceWei, minimumWei, tradeType).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_EDIT_MARKET_ITEM_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'editMarketItem',
        userWalletId,
        marketItemId,
        price,
        minimum,
        tradeType,
        signature,
        receipt,
      }, 'Edit Market Item Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'editMarketItem',
        userWalletId,
        marketItemId,
        price,
        minimum,
        tradeType,
        signature,
      }, 'Retry Edit Market Item With The Same Signature');

      await sleep(5000);

      await editMarketItem(
        userWalletId,
        marketItemId,
        price,
        minimum,
        tradeType,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const cancelMarketItem = async (
  userWalletId: string,
  marketItemId: number,
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const functionSignature = marketplaceContract.methods.cancelMarketItem(marketItemId).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_CANCEL_MARKET_ITEM_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'cancelMarketItem',
        userWalletId,
        marketItemId,
        signature,
        receipt,
      }, 'Cancel Market Item Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'cancelMarketItem',
        userWalletId,
        marketItemId,
        signature,
      }, 'Retry Cancel Market Item With The Same Signature');

      await sleep(5000);

      await cancelMarketItem(
        userWalletId,
        marketItemId,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const makeOffer = async (
  userWalletId: string,
  tradeOfferId: number,
  marketItemId: number,
  nftContract: string,
  price: number,
  tokensAttached: number[],
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const priceWei = Web3.utils.toWei(price.toString(), 'ether');
    const functionSignature = marketplaceContract.methods.makeOffer(tradeOfferId, marketItemId, nftContract, tokensAttached, priceWei).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_MAKE_OFFER_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'makeOffer',
        userWalletId,
        marketItemId,
        nftContract,
        tokensAttached,
        price,
        signature,
        receipt,
      }, 'Make Offer Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'makeOffer',
        userWalletId,
        marketItemId,
        nftContract,
        tokensAttached,
        price,
        signature,
      }, 'Retry Make Offer With The Same Signature');

      await sleep(5000);

      await makeOffer(
        userWalletId,
        tradeOfferId,
        marketItemId,
        nftContract,
        price,
        tokensAttached,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const editOffer = async (
  userWalletId: string,
  tradeOfferId: number,
  nftContract: string,
  price: number,
  tokensAttached: number[],
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const priceWei = Web3.utils.toWei(price.toString(), 'ether');
    const functionSignature = marketplaceContract.methods.editOffer(tradeOfferId, priceWei, nftContract, tokensAttached).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_EDIT_OFFER_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'editOffer',
        userWalletId,
        tradeOfferId,
        nftContract,
        price,
        tokensAttached,
        signature,
        receipt,
      }, 'Edit Offer Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'editOffer',
        userWalletId,
        tradeOfferId,
        nftContract,
        price,
        tokensAttached,
        signature,
      }, 'Retry Edit Offer With The Same Signature');

      await sleep(5000);

      await editOffer(
        userWalletId,
        tradeOfferId,
        nftContract,
        price,
        tokensAttached,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const cancelOrDeclineOffer = async (
  userWalletId: string,
  tradeOfferId: number,
  signature: string,
  data: any,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any) => void, onError: (err: any) => void,
  },
  attempts = 1,
) => {
  try {
    const { deadline, gasLimit } = data;

    const marketplaceContract = await getMarketplaceContract();
    const functionSignature = marketplaceContract.methods.cancelOrDeclineOffer(tradeOfferId).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(userWalletId, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: userWalletId,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_CANCEL_OR_DECLINE_OFFER_API_ID,
      marketplaceContract,
      userWalletId,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'cancelOrDeclineOffer',
        userWalletId,
        tradeOfferId,
        signature,
        receipt,
      }, 'Cancel Or Decline Offer Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt);
    }
  } catch (err: any) {
    if (isErrorRequireSameSignature(err.message) && attempts < config.NUMBER_OF_ENTER_RETRIES) {
      log.warn({
        func: 'cancelOrDeclineOffer',
        userWalletId,
        tradeOfferId,
        signature,
      }, 'Retry Cancel Or Decline Offer With The Same Signature');

      await sleep(5000);

      await cancelOrDeclineOffer(
        userWalletId,
        tradeOfferId,
        signature,
        data,
        { onTx, onReceipt, onError },
        attempts + 1,
      );

      return;
    }

    if (typeof onError === 'function') {
      onError(err);
    }
  }
};

export const declineMultipleOffers = async (
  tradeOfferIds: number[],
  gasLimit: number,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any, attempts?: number) => void, onError: (err: any, attempts?: number) => void,
  },
  attempts = 1,
) => {
  try {
    const marketplaceContract = await getMarketplaceContract();
    const {
      privateAddress: adminSignerPrivateAddress,
      publicAddress: adminSignerPublicAddress,
    } = getMarketplaceAdminSignerAddress();

    const functionSignature = marketplaceContract.methods.declineMultipleOffers(tradeOfferIds).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(adminSignerPublicAddress, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: adminSignerPublicAddress,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline: null,
    });
    const dataToSign = getDataToSignForEIP712(forwardTxRequest);

    const signature = sigUtil.signTypedData({
      privateKey: Buffer.from(adminSignerPrivateAddress.replace('0x', ''), 'hex'),
      data: dataToSign as any,
      version: sigUtil.SignTypedDataVersion.V4,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_DECLINE_MULTIPLE_OFFERS_API_ID,
      marketplaceContract,
      adminSignerPublicAddress,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'declineMultipleOffers',
        tradeOfferIds,
        receipt,
      }, 'declineMultipleOffers Fail');

      // so that it can be retried with new signature on the below catch
      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt, attempts);
    }
  } catch (err: any) {
    if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_MARKETPLACE_AUTO_DECLINE_RETRIES) {
      log.warn({
        func: 'declineMultipleOffers',
        tradeOfferIds,
      }, 'Retry declineMultipleOffers With The Different Signature');

      await sleep(5000);

      await declineMultipleOffers(tradeOfferIds, gasLimit, { onTx, onReceipt, onError }, attempts + 1);
      return;
    }

    if (typeof onError === 'function') {
      onError(err, attempts);
    }
  }
};

export const cancelMultipleMarketItems = async (
  marketItemIds: number[],
  gasLimit: number,
  {
    onTx, onReceipt, onError,
  }: {
    onTx: (txHash: string) => void, onReceipt: (receipt: any, attempts?: number) => void, onError: (err: any, attempts?: number) => void,
  },
  attempts = 1,
) => {
  try {
    const marketplaceContract = await getMarketplaceContract();
    const {
      privateAddress: adminSignerPrivateAddress,
      publicAddress: adminSignerPublicAddress,
    } = getMarketplaceAdminSignerAddress();

    const functionSignature = marketplaceContract.methods.declineMultipleItems(marketItemIds).encodeABI();

    const batchId = 0;
    const batchNonce = await getBatchNonce(adminSignerPublicAddress, batchId);

    const forwardTxRequest = buildForwardTxRequest({
      from: adminSignerPublicAddress,
      to: marketplaceContract.options.address,
      gasLimit,
      batchId,
      batchNonce,
      data: functionSignature,
      deadline: null,
    });
    const dataToSign = getDataToSignForEIP712(forwardTxRequest);

    const signature = sigUtil.signTypedData({
      privateKey: Buffer.from(adminSignerPrivateAddress.replace('0x', ''), 'hex'),
      data: dataToSign as any,
      version: sigUtil.SignTypedDataVersion.V4,
    });

    const domainSeparator = getDomainSeperator();

    const receipt = await executeMetaTransaction(
      config.BICONOMY_MARKETPLACE_CANCEL_MULTIPLE_MARKET_ITEMS_API_ID,
      marketplaceContract,
      adminSignerPublicAddress,
      forwardTxRequest,
      signature,
      domainSeparator,
      { onTx },
      gasLimit,
    );

    if (!Number(receipt.status)) {
      log.error({
        func: 'cancelMultipleMarketItems',
        marketItemIds,
        receipt,
      }, 'cancelMultipleMarketItems Fail');

      // so that it can be retried with new signature on the below catch
      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    if (typeof onReceipt === 'function') {
      onReceipt(receipt, attempts);
    }
  } catch (err: any) {
    if (isErrorRequireRetry(err.message) && attempts < config.NUMBER_OF_MARKETPLACE_AUTO_CANCEL_RETRIES) {
      log.warn({
        func: 'cancelMultipleMarketItems',
        marketItemIds,
      }, 'Retry cancelMultipleMarketItems With The Different Signature');

      await sleep(5000);

      await cancelMultipleMarketItems(marketItemIds, gasLimit, { onTx, onReceipt, onError }, attempts + 1);
      return;
    }

    if (typeof onError === 'function') {
      onError(err, attempts);
    }
  }
};

const getMarketplaceContractAddress = async () => {
  const marketplaceContract = await getMarketplaceContract();
  return marketplaceContract.options.address;
};

const transformMarketItem = (contractMarketItem: any): ContractMarketItem => {
  const {
    itemId,
    nftContract,
    tokenId,
    seller,
    buyer,
    price,
    tradeType,
    minimum,
    modifiedAt,
    soldAt,
    canceledAt,
    expiresAt,
  } = contractMarketItem;

  return {
    id: Number(itemId),
    nftContract,
    tokenId: Number(tokenId),
    seller,
    buyer: Number(buyer) ? buyer : null,
    price: Number(Web3.utils.fromWei(price, 'ether')),
    tradeType: Number(tradeType),
    minimum: Number(Web3.utils.fromWei(minimum, 'ether')),
    modifiedAt: Number(modifiedAt) ? fromContractTimestampToDate(Number(modifiedAt)) : null,
    soldAt: Number(soldAt) ? fromContractTimestampToDate(Number(soldAt)) : null,
    canceledAt: Number(canceledAt) ? fromContractTimestampToDate(Number(canceledAt)) : null,
    expiresAt: Number(expiresAt) ? fromContractTimestampToDate(Number(expiresAt)) : null,
  };
};

const transformTradeOffer = (contractTradeOffer: any): ContractTradeOffer => {
  const {
    offerId,
    marketItemId,
    offerMaker,
    nftContract,
    tokensAttached,
    amount,
    modifiedAt,
    fulfilledAt,
    canceledAt,
    declinedAt,
    expiresAt,
  } = contractTradeOffer;

  return {
    id: Number(offerId),
    marketItemId: Number(marketItemId),
    offerMaker,
    nftContract,
    tokensAttached: tokensAttached ? tokensAttached.map((tokenId: string) => Number(tokenId)) : [],
    price: Number(Web3.utils.fromWei(amount, 'ether')),
    modifiedAt: Number(modifiedAt) ? fromContractTimestampToDate(Number(modifiedAt)) : null,
    fulfilledAt: Number(fulfilledAt) ? fromContractTimestampToDate(Number(fulfilledAt)) : null,
    canceledAt: Number(canceledAt) ? fromContractTimestampToDate(Number(canceledAt)) : null,
    declinedAt: Number(declinedAt) ? fromContractTimestampToDate(Number(declinedAt)) : null,
    expiresAt: Number(expiresAt) ? fromContractTimestampToDate(Number(expiresAt)) : null,
  };
};

const transformReleasedTrade = (contractReleasedTrade: any): ContractReleasedTrade => {
  const {
    marketItemId,
    tradeOfferId,
    nftContract,
    tokenId,
    seller,
    buyer,
    price,
    offeredNftContract,
    tokensAttached,
    marketFee,
    timestamp,
  } = contractReleasedTrade;

  return {
    id: Number(marketItemId),
    tradeOfferId: Number(tradeOfferId) ? Number(tradeOfferId) : null,
    nftContract,
    tokenId: Number(tokenId),
    seller,
    buyer,
    price: Number(Web3.utils.fromWei(price, 'ether')),
    offeredNftContract,
    tokensAttached: tokensAttached ? tokensAttached.map((tid: string) => Number(tid)) : [],
    marketFee: NP.strip(marketFee / 100),
    timestamp: Number(timestamp) ? fromContractTimestampToDate(Number(timestamp)) : null,
  };
};

export const fetchMarketItemById = async (marketItemId: number) => {
  const marketplaceContract = await getMarketplaceContract();

  const fetchMarketItemByIdFunc = async () => marketplaceContract.methods.idToMarketItems(marketItemId).call();
  const { result } = await exponentialBackOff(fetchMarketItemByIdFunc);

  return transformMarketItem(result);
};

export const fetchTradeOfferById = async (tradeOfferId: number) => {
  const marketplaceContract = await getMarketplaceContract();

  const fetchTradeOfferByIdFunc = async () => marketplaceContract.methods.idToOffers(tradeOfferId).call();
  const { result } = await exponentialBackOff(fetchTradeOfferByIdFunc);

  return transformTradeOffer(result);
};

export const fetchActiveMarketItems = async (offset: number, limit: number) => {
  const marketplaceContract = await getMarketplaceContract();

  const fetchActiveMarketItemsFunc = async () => marketplaceContract.methods.fetchActiveMarketItems(offset, limit).call();
  const { result } = await exponentialBackOff(fetchActiveMarketItemsFunc);

  const count = Number(result[0]);
  const rows: ContractMarketItem[] = result[1].map((item: any) => transformMarketItem(item));

  return {
    count, rows,
  };
};

export const fetchActiveTradeOffers = async (offset: number, limit: number) => {
  const marketplaceContract = await getMarketplaceContract();

  const fetchActiveTradeOffersFunc = async () => marketplaceContract.methods.fetchActiveTradeOffers(offset, limit).call();
  const { result } = await exponentialBackOff(fetchActiveTradeOffersFunc);

  const count = Number(result[0]);
  const rows: ContractTradeOffer[] = result[1].map((item: any) => transformTradeOffer(item));

  return {
    count, rows,
  };
};

export const fetchReleasedTradeById = async (marketItemId: number) => {
  const marketplaceContract = await getMarketplaceContract();

  const fetchReleasedTradeByIdFunc = async () => marketplaceContract.methods.releasedTrades(marketItemId).call();
  const { result } = await exponentialBackOff(fetchReleasedTradeByIdFunc);

  return transformReleasedTrade(result);
};

export const getMarketFeePercent = async () => {
  const marketplaceContract = await getMarketplaceContract();

  const getMarketFeeFunc = async () => marketplaceContract.methods.getMarketFee().call();
  const { result } = await exponentialBackOff(getMarketFeeFunc);

  // Sample marketFee is 200 for 2% to hold down to 0.02%
  return NP.strip(result / 100);
};

export const getMarketFeeRecipient = async () => {
  const marketplaceContract = await getMarketplaceContract();

  const getMarketFeeRecipientFunc = async () => marketplaceContract.methods.getMarketFeeRecipient().call();
  const { result } = await exponentialBackOff(getMarketFeeRecipientFunc);

  return result;
};

export const setApprovalForAllForMarketplace = async (userWalletId: string, nftContract: string, isApproved: boolean) => {
  const marketplaceContractAddress = await getMarketplaceContractAddress();
  const contract = await getContractFromAddress(nftContract);

  const polygonWeb3 = getPolygonWeb3();
  const gasPrice = await getGasPrice(polygonWeb3);

  const setApprovalForAllFunc = async () => contract.methods.setApprovalForAll(marketplaceContractAddress, isApproved).send({
    from: userWalletId,
    gas: config.BICONOMY_CUSTOM_GAS_LIMIT,
    gasPrice,
  });
  await exponentialBackOff(setApprovalForAllFunc);
};

export const isMarketplaceContractSuccess = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    type, marketItemId, tradeOfferId, updatedAt, userWalletId, tokenId,
  } = marketplaceAssignment;

  const isMarketItemContractCall = [
    MarketplaceAssignmentType.CreateMarketItem,
    MarketplaceAssignmentType.EditMarketItem,
    MarketplaceAssignmentType.CancelMarketItem,
    MarketplaceAssignmentType.PurchaseMarketItem,
    MarketplaceAssignmentType.AutoCancelMarketItem,
  ].includes(type);

  const isTradeOfferContractCall = [
    MarketplaceAssignmentType.MakeOffer,
    MarketplaceAssignmentType.EditOffer,
    MarketplaceAssignmentType.CancelOrDeclineOffer,
    MarketplaceAssignmentType.FulfillOffer,
    MarketplaceAssignmentType.AutoDeclineOffer,
  ].includes(type);

  const marketItem = isMarketItemContractCall && marketItemId && await fetchMarketItemById(marketItemId);
  const tradeOffer = isTradeOfferContractCall && tradeOfferId && await fetchTradeOfferById(tradeOfferId);

  // empty market item:
  // [
  //   "0",
  //   "0x0000000000000000000000000000000000000000",
  //   "0",
  //   "0x0000000000000000000000000000000000000000",
  //   "0x0000000000000000000000000000000000000000",
  //   "0",
  //   "0",
  //   "0",
  //   "0",
  //   "0",
  //   "0",
  // ]

  // empty trade offer:
  // [
  //   "0",
  //   "0",
  //   "0x0000000000000000000000000000000000000000",
  //   "0x0000000000000000000000000000000000000000",
  //   [],
  //   "0",
  //   "0",
  //   "0",
  //   "0",
  //   "0",
  // ]

  switch (type) {
    case MarketplaceAssignmentType.CreateMarketItem:
      return marketItemId === marketItem.id
        && toChecksumAddress(userWalletId) === toChecksumAddress(marketItem.seller)
        && tokenId === marketItem.tokenId
        && moment.utc(marketItem.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.EditMarketItem:
      return moment.utc(marketItem.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.CancelMarketItem:
    case MarketplaceAssignmentType.AutoCancelMarketItem:
      return Boolean(marketItem.canceledAt) && moment.utc(marketItem.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.PurchaseMarketItem:
      return Boolean(marketItem.soldAt) && moment.utc(marketItem.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.MakeOffer:
      return tradeOfferId === tradeOffer.id
        && toChecksumAddress(userWalletId) === toChecksumAddress(tradeOffer.offerMaker)
        && marketItemId === tradeOffer.marketItemId
        && moment.utc(tradeOffer.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.EditOffer:
      return moment.utc(tradeOffer.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.CancelOrDeclineOffer:
      return Boolean(tradeOffer.canceledAt || tradeOffer.declinedAt) && moment.utc(tradeOffer.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.FulfillOffer:
      return Boolean(tradeOffer.fulfilledAt) && moment.utc(tradeOffer.modifiedAt).isAfter(moment.utc(updatedAt));

    case MarketplaceAssignmentType.AutoDeclineOffer:
      return Boolean(tradeOffer.declinedAt) && moment.utc(tradeOffer.modifiedAt).isAfter(moment.utc(updatedAt));

    default:
      return false;
  }
};

// Used for purchaseMarketItem, fullfillOffer
export const checkMarketplaceTransaction = async (marketplaceAssignment: MarketplaceAssignment) => {
  const {
    type,
    userWalletId,
    marketItemId,
    tradeOfferId,
    data,
  } = marketplaceAssignment;

  let paidStatus = TransactionPaidStatus.Paid;
  try {
    const receipt = await getTransactionReceiptMined(marketplaceAssignment, moment.utc());
    if (!Number(receipt?.status)) {
      log.error({
        func: 'checkMarketplaceTransaction',
        type,
        userWalletId,
        marketItemId,
        tradeOfferId,
        transactionHash: marketplaceAssignment.transactionHash,
        data,
        receipt,
      }, 'checkMarketplaceTransaction Receipt Fail');

      throw new Error('Sorry, transaction status was not successful. Please try again.');
    }

    log.info({
      func: 'checkMarketplaceTransaction',
      type,
      userWalletId,
      marketItemId,
      tradeOfferId,
      transactionHash: marketplaceAssignment.transactionHash,
      data,
      receipt,
    }, `checkMarketplaceTransaction On receipt For Market Item ${marketItemId}`);
  } catch (err: any) {
    log.error({
      func: 'checkMarketplaceTransaction',
      type,
      userWalletId,
      marketItemId,
      tradeOfferId,
      transactionHash: marketplaceAssignment.transactionHash,
      err,
    }, `checkMarketplaceTransaction On Error For MarketItem ${marketItemId}`);

    let errorMsg = err.message;
    const isContractSuccess = await isMarketplaceContractSuccess(marketplaceAssignment).catch((err2) => {
      log.error({
        func: 'checkMarketplaceTransaction',
        type,
        userWalletId,
        marketItemId,
        tradeOfferId,
        transactionHash: marketplaceAssignment.transactionHash,
        data,
        err: err2,
      }, `checkMarketplaceTransaction/isMarketplaceContractSuccess Error For MarketItem ${marketItemId}`);
    });

    if (isContractSuccess) {
      // edge case: we are raising new transaction if the previous one is not mined within 1000 seconds
      // sometimes the previous transaction is mined while we are generating new one
      // so new one fails with the `Signer and signature do not match` error
      // in that case, we have to mark the transaction as completed because it's actually a successful transaction
      paidStatus = TransactionPaidStatus.Paid;
    } else if (errorMsg?.includes('Transaction was not mined within')) {
      // paidStatus = PaidStatus.Postponed;
      throw new ContractError(errorMsg, {
        transactionHash: marketplaceAssignment.transactionHash,
      });
    } else {
      if (errorMsg?.includes('execution reverted: Signer and signature do not match')) {
        errorMsg += '\n This might be because your previous transaction was not minded yet. Please try again.';
      }

      throw new ContractError(errorMsg, {
        transactionHash: marketplaceAssignment.transactionHash,
      });
    }
  }

  return paidStatus;
};

export const estimateGasLimitForPurchaseMarketItem = async (marketItemId: number, userWalletId: string) => {
  const marketplaceContract = await getMarketplaceContract();
  const estimateGasFunc = async () => marketplaceContract.methods
    .purchaseMarketItem(marketItemId)
    .estimateGas({ from: userWalletId });
  const { result: gasLimit } = await exponentialBackOff(estimateGasFunc);

  return gasLimit;
};

export const estimateGasLimitForFulfillOffer = async (tradeOfferId: number, userWalletId: string) => {
  const marketplaceContract = await getMarketplaceContract();
  const estimateGasFunc = async () => marketplaceContract.methods
    .fulfillOffer(tradeOfferId)
    .estimateGas({ from: userWalletId });
  const { result: gasLimit } = await exponentialBackOff(estimateGasFunc);

  return gasLimit;
};
