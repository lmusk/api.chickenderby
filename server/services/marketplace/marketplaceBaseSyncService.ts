/* eslint-disable class-methods-use-this */
// Dependencies
import * as moment from 'moment-timezone';
import * as _ from 'lodash';
import Sequelize from 'sequelize';
const { Op } = Sequelize;
import { Job } from 'bull';

// Config
import config from '../../config';

// Models
import { MarketplaceAssignment } from '../../sequelize/models/MarketplaceAssignment';
import { MarketItem } from '../../sequelize/models/MarketItem';
import { TradeOffer } from '../../sequelize/models/TradeOffer';
import { TradeActivity } from '../../sequelize/models/TradeActivity';
import { Transaction } from '../../sequelize/models/Transaction';
import { Chicken } from '../../sequelize/models/Chicken';
import { TokenTradeActivity } from '../../sequelize/models/TokenTradeActivity';
import { TokenTradeOffer } from '../../sequelize/models/TokenTradeOffer';
import { UserWallet } from '../../sequelize/models/UserWallet';

// Services
import { redisLock } from '../redisLock';
import { isDeploying, isMarketplaceSyncEnabled } from '../settingService';
import { redisConnect, redisGetAsync } from '../redisClient';
import { getTradePreferenceForTradeType, afterCancelMarketItem, afterCancelOrDeclineOffer, afterCreateMarketItem, afterEditMarketItem, afterMakeOffer, afterEditOffer, afterPurchaseMarketItem, afterFulfillOffer, markMarketItemToCancel } from './marketplaceService';
import { createUserWallet } from '../userWalletService';

// Contracts
import { toChecksumAddress } from '../contracts/web3Service';
import { fetchMarketItemById, fetchTradeOfferById, fetchActiveMarketItems, fetchActiveTradeOffers, fetchReleasedTradeById } from '../contracts/marketplaceContractService';

// Utils
import { log } from '../../utils';

// Types
import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import { MarketplaceAssignmentType } from '../../types/marketplace/marketplaceAssignmentType';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { ContractType } from '../../types/contracts/contractType';
import { ContractMarketItem } from '../../types/marketplace/contractMarketItem';
import { ContractTradeOffer } from '../../types/marketplace/contractTradeOffer';

export abstract class MarketplaceBaseSyncService {
  nftContract;

  contractType;

  redisCacheKey;

  constructor(nftContract: string, contractType: ContractType, redisCacheKey: string) {
    this.nftContract = nftContract;
    this.contractType = contractType;
    this.redisCacheKey = redisCacheKey;
  }

  // mismatching status
  isSoldMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.id === contractMarketItem.id
      && Boolean(marketItem.soldAt) !== Boolean(contractMarketItem.soldAt) && !!contractMarketItem.soldAt;
  }

  isNotSoldMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.id === contractMarketItem.id
      && Boolean(marketItem.soldAt) !== Boolean(contractMarketItem.soldAt) && !contractMarketItem.soldAt;
  }

  isCanceledMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.id === contractMarketItem.id
      && Boolean(marketItem.canceledAt) !== Boolean(contractMarketItem.canceledAt) && !!contractMarketItem.canceledAt;
  }

  isNotCanceledMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.id === contractMarketItem.id
      && Boolean(marketItem.canceledAt) !== Boolean(contractMarketItem.canceledAt) && !contractMarketItem.canceledAt;
  }

  isCanceledOrDeclinedMismatch(tradeOffer: TradeOffer, contractTradeOffer: ContractTradeOffer) {
    return tradeOffer.id === contractTradeOffer.id
      && Boolean(tradeOffer.canceledAt || tradeOffer.declinedAt) !== Boolean(contractTradeOffer.canceledAt || contractTradeOffer.declinedAt)
      && !!(contractTradeOffer.canceledAt || contractTradeOffer.declinedAt);
  }

  isNotCanceledOrDeclinedMismatch(tradeOffer: TradeOffer, contractTradeOffer: ContractTradeOffer) {
    return tradeOffer.id === contractTradeOffer.id
      && Boolean(tradeOffer.canceledAt || tradeOffer.declinedAt) !== Boolean(contractTradeOffer.canceledAt || contractTradeOffer.declinedAt)
      && !(contractTradeOffer.canceledAt || contractTradeOffer.declinedAt);
  }

  isCreatedMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.assignmentType === MarketplaceAssignmentType.CreateMarketItem && marketItem.assignmentStatus !== AssignmentStatus.Success
      && marketItem.id === contractMarketItem.id;
  }

  isNotCreatedMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return !(marketItem.assignmentType === MarketplaceAssignmentType.CreateMarketItem && marketItem.assignmentStatus !== AssignmentStatus.Success)
      && !contractMarketItem.id;
  }

  isOfferedMismatch(tradeOffer: TradeOffer, contractTradeOffer: ContractTradeOffer) {
    return tradeOffer.assignmentType === MarketplaceAssignmentType.MakeOffer && tradeOffer.assignmentStatus !== AssignmentStatus.Success
        && tradeOffer.id === contractTradeOffer.id;
  }

  isNotOfferedMismatch(tradeOffer: TradeOffer, contractTradeOffer: ContractTradeOffer) {
    return !(tradeOffer.assignmentType === MarketplaceAssignmentType.MakeOffer && tradeOffer.assignmentStatus !== AssignmentStatus.Success)
      && !contractTradeOffer.id;
  }

  isEditMarketItemMismatch(marketItem: MarketItem, contractMarketItem: ContractMarketItem) {
    return marketItem.id === contractMarketItem.id
      && (
        marketItem.tradeType !== contractMarketItem.tradeType
        || marketItem.price !== contractMarketItem.price
        || marketItem.minimum !== contractMarketItem.minimum
      );
  }

  isEditOfferMismatch(tradeOffer: TradeOffer, contractTradeOffer: ContractTradeOffer) {
    return tradeOffer.id === contractTradeOffer.id
      && (
        tradeOffer.price !== contractTradeOffer.price
        || tradeOffer.nftContract !== contractTradeOffer.nftContract
        || !_.isEqual(tradeOffer.tokensAttached || [], contractTradeOffer.tokensAttached || [])
      );
  }

  async syncCanceledOrDeclinedTradeOffer(contractMarketItem: ContractMarketItem, contractTradeOffer: ContractTradeOffer, syncedAt: Date) {
    const { seller, tokenId } = contractMarketItem;
    const {
      id: tradeOfferId, marketItemId, offerMaker, nftContract, canceledAt, declinedAt,
    } = contractTradeOffer;
    const userWalletId = declinedAt ? seller : offerMaker;

    return TradeOffer.sequelize.transaction(async (t) => {
      const cancelOrDeclineMarketplaceAssignment = await MarketplaceAssignment.create({
        userWalletId,
        type: MarketplaceAssignmentType.CancelOrDeclineOffer,
        marketItemId,
        nftContract,
        tokenId,
        tradeOfferId,
        data: {
          syncedAt,
        },
      }, { transaction: t });

      // TODO: not sure how to record the transaction hash for now
      await afterCancelOrDeclineOffer(cancelOrDeclineMarketplaceAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        canceledAt,
        declinedAt,
        syncedAt,
        transaction: t,
      });
    });
  }

  async syncNotCanceledOrDeclinedTradeOffer(tradeOffer: TradeOffer, syncedAt: Date) {
    const { id: tradeOfferId } = tradeOffer;
    return TradeOffer.sequelize.transaction(async (t) => {
      await tradeOffer.update({
        canceledAt: null,
        declinedAt: null,
        reason: null,
        syncedAt,
      }, {
        transaction: t,
      });

      const cancelOrDeclineMarketplaceAssignment = await MarketplaceAssignment.findOne({
        where: {
          tradeOfferId,
          type: [MarketplaceAssignmentType.CancelOrDeclineOffer, MarketplaceAssignmentType.AutoDeclineOffer],
          status: AssignmentStatus.Success,
        },
        transaction: t,
      });
      if (cancelOrDeclineMarketplaceAssignment) {
        await cancelOrDeclineMarketplaceAssignment.update({
          status: AssignmentStatus.Error,
          data: {
            ...cancelOrDeclineMarketplaceAssignment.toJSON().data,
            syncedAt,
          },
        }, { transaction: t });
      }
    });
  }

  async syncOfferedTradeOffer(contractMarketItem: ContractMarketItem, contractTradeOffer: ContractTradeOffer, syncedAt: Date) {
    const { tokenId } = contractMarketItem;
    const {
      id: tradeOfferId, marketItemId, offerMaker, nftContract, price, tokensAttached,
    } = contractTradeOffer;

    return TradeOffer.sequelize.transaction(async (t) => {
      const makeOfferAssignment = await MarketplaceAssignment.create({
        userWalletId: offerMaker,
        type: MarketplaceAssignmentType.MakeOffer,
        marketItemId,
        tokenId,
        tradeOfferId,
        nftContract,
        tokensAttached,
        price,
        data: {
          syncedAt,
        },
      }, {
        transaction: t,
      });

      return afterMakeOffer(makeOfferAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        transaction: t,
      });
    });
  }

  async syncEditOffer(contractMarketItem: ContractMarketItem, contractTradeOffer: ContractTradeOffer, syncedAt: Date) {
    const { tokenId } = contractMarketItem;
    const {
      id: tradeOfferId, marketItemId, offerMaker, nftContract, price, tokensAttached,
    } = contractTradeOffer;

    return TradeOffer.sequelize.transaction(async (t) => {
      const editOfferAssignment = await MarketplaceAssignment.create({
        userWalletId: offerMaker,
        type: MarketplaceAssignmentType.EditOffer,
        marketItemId,
        tokenId,
        tradeOfferId,
        price,
        nftContract,
        tokensAttached,
        data: {
          syncedAt,
        },
      }, {
        transaction: t,
      });

      return afterEditOffer(editOfferAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        transaction: t,
      });
    });
  }

  async syncNotOfferedTradeOffer(contractTradeOffer: ContractTradeOffer, tradeOffer: TradeOffer, syncedAt: Date) {
    const {
      id: tradeOfferId, nftContract, tokensAttached,
    } = contractTradeOffer;

    return MarketItem.sequelize.transaction(async (t) => {
      for (const attachedTokenId of tokensAttached) {
        await TokenTradeOffer.destroy({
          where: {
            nftContract,
            tokenId: attachedTokenId,
            tradeOfferId,
          },
          transaction: t,
        });
      }

      await tradeOffer.update({
        assignmentType: MarketplaceAssignmentType.MakeOffer,
        assignmentStatus: AssignmentStatus.Error,
        syncedAt,
      }, {
        transaction: t,
      });

      const makeOfferMarketplaceAssignment = await MarketplaceAssignment.findOne({
        where: {
          tradeOfferId,
          type: MarketplaceAssignmentType.MakeOffer,
          status: AssignmentStatus.Success,
        },
        transaction: t,
      });
      if (makeOfferMarketplaceAssignment) {
        await makeOfferMarketplaceAssignment.update({
          status: AssignmentStatus.Error,
          data: {
            ...makeOfferMarketplaceAssignment.toJSON().data,
            syncedAt,
          },
        }, { transaction: t });
      }
    });
  }

  async syncTradeOffersWithDatabase(job: Job) {
    try {
      const tradeOffers = await TradeOffer.unscoped().findAll({
        include: [{
          model: MarketItem.unscoped(),
          where: {
            nftContract: this.nftContract,
          },
        }],
        where: {
          [Op.not]: {
            syncedAt: {
              [Op.not]: null,
            },
            [Op.or]: [{
              fulfilledAt: {
                [Op.not]: null,
              },
            }, {
              canceledAt: {
                [Op.not]: null,
              },
            }, {
              declinedAt: {
                [Op.not]: null,
              },
            }],
          },
          updatedAt: {
            // needs some delay because the contract status changes sometime (usually a few seconds) after getting the receipt
            [Op.lte]: moment.utc().subtract(config.MARKETPLACE_SYNC_DURATION_MINUTES, 'minutes').toDate(),
          },
        },
        order: [['syncedAt', 'ASC']],
        limit: config.MARKETPLACE_SYNC_ITEM_LIMIT,
      });

      let numberOfTradeOffersSyncedWithDatabase = 0;
      for (const tradeOffer of tradeOffers) {
        const { id: tradeOfferId } = tradeOffer;

        try {
          await redisLock(`${config.lock.marketplace}/${tradeOffer.marketItemId}`, 30 * 1000, async () => {
            // To skip pendings that happened after finding all market items
            const pendingMarketplaceAssignment = await MarketplaceAssignment.findOne({
              where: {
                tradeOfferId,
                [Op.or]: [{
                  status: AssignmentStatus.Pending,
                }, {
                  updatedAt: {
                    [Op.gte]: moment.utc().subtract(config.MARKETPLACE_SYNC_DURATION_MINUTES, 'minutes').toDate(),
                  },
                }],
              },
            });
            if (pendingMarketplaceAssignment) {
              return;
            }

            await tradeOffer.reload();

            const contractTradeOffer = await fetchTradeOfferById(tradeOfferId);
            const { marketItemId } = contractTradeOffer;
            const contractMarketItem = await fetchMarketItemById(marketItemId);
            const syncedAt = moment.utc().toDate();

            if (this.isCanceledOrDeclinedMismatch(tradeOffer, contractTradeOffer)) {
              await this.syncCanceledOrDeclinedTradeOffer(contractMarketItem, contractTradeOffer, syncedAt);
            } else if (this.isNotCanceledOrDeclinedMismatch(tradeOffer, contractTradeOffer)) {
              await this.syncNotCanceledOrDeclinedTradeOffer(tradeOffer, syncedAt);
            } else if (this.isOfferedMismatch(tradeOffer, contractTradeOffer)) {
              await this.syncOfferedTradeOffer(contractMarketItem, contractTradeOffer, syncedAt);
            } else if (this.isNotOfferedMismatch(tradeOffer, contractTradeOffer)) {
              await this.syncNotOfferedTradeOffer(contractTradeOffer, tradeOffer, syncedAt);
            } else if (this.isEditOfferMismatch(tradeOffer, contractTradeOffer)) {
              await this.syncEditOffer(contractMarketItem, contractTradeOffer, syncedAt);
            } else {
              await tradeOffer.update({
                syncedAt,
              });
            }
          });

          numberOfTradeOffersSyncedWithDatabase += 1;
        } catch (err) {
          log.error({
            func: 'syncTradeOffersWithDatabase',
            err,
          }, `syncTradeOffersWithDatabase Error With Trade Offer ${tradeOfferId}`);

          await job.log(`syncTradeOffersWithDatabase Error With Trade Offer ${tradeOfferId}: ${err}`);
        }
      }

      await job.update({
        numberOfTradeOffersSyncedWithDatabase,
      });

      log.info({
        func: 'syncTradeOffersWithDatabase',
        nftContract: this.nftContract,
        contractType: this.contractType,
        numberOfTradeOffersSyncedWithDatabase,
      }, 'syncTradeOffersWithDatabase Finish');
    } catch (err) {
      log.error({
        func: 'syncTradeOffersWithDatabase',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncTradeOffersWithDatabase Error');

      await job.log(`syncTradeOffersWithDatabase Error ${err}`);
    }
  }

  async syncSoldMarketItem(contractMarketItem: ContractMarketItem, syncedAt: Date) {
    // purchase or fulfillOffer failed on the backend
    // or directly purchased or fulfilled on the contract end
    // transactionHash will be filled on syncWithPolygonScan
    const {
      id: marketItemId, buyer, tokenId, nftContract,
    } = contractMarketItem;
    const releasedTrade = await fetchReleasedTradeById(marketItemId);

    if (releasedTrade.tradeOfferId) {
      // fulfilled
      await MarketItem.sequelize.transaction(async (t) => {
        const fulfillMarketplaceAssignment = await MarketplaceAssignment.create({
          userWalletId: buyer,
          type: MarketplaceAssignmentType.FulfillOffer,
          marketItemId,
          tradeOfferId: releasedTrade.tradeOfferId,
          nftContract:
          tokenId,
          data: {
            syncedAt,
          },
        }, { transaction: t });
        await afterFulfillOffer(fulfillMarketplaceAssignment, TransactionPaidStatus.Paid, t);
      });
    } else {
      // purchased
      await MarketItem.sequelize.transaction(async (t) => {
        const purchaseMarketplaceAssignment = await MarketplaceAssignment.create({
          userWalletId: buyer,
          type: MarketplaceAssignmentType.PurchaseMarketItem,
          marketItemId,
          nftContract,
          tokenId,
          data: {
            syncedAt,
          },
        }, { transaction: t });
        await afterPurchaseMarketItem(purchaseMarketplaceAssignment, TransactionPaidStatus.Paid, t);
      });
    }
  }

  async syncNotSoldMarketItem(contractMarketItem: ContractMarketItem, marketItem: MarketItem, syncedAt: Date) {
    const { id: marketItemId, tokenId } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      await marketItem.update({
        soldAt: null,
        buyer: null,
        syncedAt,
      }, { transaction: t });

      const fulfilledTradeOffer = await TradeOffer.findOne({
        where: {
          marketItemId,
          fulfilledAt: {
            [Op.not]: null,
          },
        },
      });
      if (fulfilledTradeOffer) {
        await fulfilledTradeOffer.update({
          fulfilledAt: null,
          syncedAt,
        }, { transaction: t });

        const fulfilledMarketplaceAssignment = await MarketplaceAssignment.findOne({
          where: {
            tradeOfferId: fulfilledTradeOffer.id,
            type: MarketplaceAssignmentType.FulfillOffer,
            status: AssignmentStatus.Success,
          },
          transaction: t,
        });
        if (fulfilledMarketplaceAssignment) {
          await fulfilledMarketplaceAssignment.update({
            status: AssignmentStatus.Error,
            data: {
              ...fulfilledMarketplaceAssignment.toJSON().data,
              syncedAt,
            },
          }, { transaction: t });
        }

        await Transaction.destroy({
          where: {
            associatedObjectType: 'tradeOffer',
            associatedObjectId: fulfilledTradeOffer.id,
          },
          transaction: t,
        });
      } else {
        const purchasedMarketplaceAssignment = await MarketplaceAssignment.findOne({
          where: {
            marketItemId,
            type: MarketplaceAssignmentType.PurchaseMarketItem,
            status: AssignmentStatus.Success,
          },
          transaction: t,
        });
        if (purchasedMarketplaceAssignment) {
          await purchasedMarketplaceAssignment.update({
            status: AssignmentStatus.Error,
            data: {
              ...purchasedMarketplaceAssignment.toJSON().data,
              syncedAt,
            },
          }, { transaction: t });
        }

        await Transaction.destroy({
          where: {
            associatedObjectType: 'marketItem',
            associatedObjectId: marketItemId,
          },
          transaction: t,
        });
      }

      const tradeActivity = await TradeActivity.findByPk(marketItemId);
      if (tradeActivity) {
        const lastTradeActivity = await TradeActivity.findOne({
          where: {
            id: {
              [Op.not]: marketItemId,
            },
            tokenId,
          },
          order: [['id', 'DESC']],
        });

        const tokensAttached = fulfilledTradeOffer?.tokensAttached || [];
        switch (this.contractType) {
          case ContractType.Chicken:
            await Chicken.update({
              lastActiveMarketItemId: marketItemId,
              lastTradeActivityId: lastTradeActivity?.id || null,
            }, {
              where: {
                id: tokenId,
              },
              transaction: t,
            });

            for (const attachedTokenId of tokensAttached) {
              await TokenTradeActivity.destroy({
                where: {
                  nftContract: fulfilledTradeOffer.nftContract,
                  tokenId: attachedTokenId,
                  tradeActivityId: tradeActivity.id,
                },
                transaction: t,
              });
            }
            break;

          default:
            break;
        }

        await tradeActivity.destroy({ transaction: t });
      }
    });
  }

  async syncCanceledMarketItem(contractMarketItem: ContractMarketItem, syncedAt: Date) {
    const {
      id: marketItemId, seller, tokenId, nftContract,
    } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      const cancelMarketplaceAssignment = await MarketplaceAssignment.create({
        userWalletId: seller,
        type: MarketplaceAssignmentType.CancelMarketItem,
        marketItemId,
        nftContract,
        tokenId,
        data: {
          syncedAt,
        },
      }, { transaction: t });

      const { canceledAt } = contractMarketItem;
      // TODO: not sure how to record the transaction hash for now
      return afterCancelMarketItem(cancelMarketplaceAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        canceledAt,
        transaction: t,
      });
    });
  }

  async syncNotCanceledMarketItem(contractMarketItem: ContractMarketItem, marketItem: MarketItem, syncedAt: Date) {
    const { id: marketItemId, tokenId } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      switch (this.contractType) {
        case ContractType.Chicken:
          await Chicken.update({
            lastActiveMarketItemId: marketItemId,
          }, {
            where: {
              id: tokenId,
            },
            transaction: t,
          });
          break;

        default:
          break;
      }

      await marketItem.update({
        canceledAt: null,
        syncedAt,
      }, {
        transaction: t,
      });

      const cancelMarketplaceAssignment = await MarketplaceAssignment.findOne({
        where: {
          marketItemId,
          type: [MarketplaceAssignmentType.CancelMarketItem, MarketplaceAssignmentType.AutoCancelMarketItem],
          status: AssignmentStatus.Success,
        },
        transaction: t,
      });
      if (cancelMarketplaceAssignment) {
        await cancelMarketplaceAssignment.update({
          status: AssignmentStatus.Error,
          data: {
            ...cancelMarketplaceAssignment.toJSON().data,
            syncedAt,
          },
        }, { transaction: t });
      }
    });
  }

  async syncCreatedMarketItem(contractMarketItem: ContractMarketItem, syncedAt: Date) {
    const {
      id: marketItemId, seller, tokenId, nftContract, price, minimum, tradeType,
    } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      const createMarketplaceAssignment = await MarketplaceAssignment.create({
        userWalletId: seller,
        type: MarketplaceAssignmentType.CreateMarketItem,
        marketItemId,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        data: {
          syncedAt,
        },
      }, {
        transaction: t,
      });

      return afterCreateMarketItem(createMarketplaceAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        transaction: t,
        syncedAt,
      });
    });
  }

  async syncNotCreatedMarketItem(contractMarketItem: ContractMarketItem, marketItem: MarketItem, syncedAt: Date) {
    const { id: marketItemId, tokenId } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      switch (this.contractType) {
        case ContractType.Chicken:
          await Chicken.update({
            lastActiveMarketItemId: null,
          }, {
            where: {
              id: tokenId,
            },
            transaction: t,
          });
          break;

        default:
          break;
      }

      await marketItem.update({
        assignmentType: MarketplaceAssignmentType.CreateMarketItem,
        assignmentStatus: AssignmentStatus.Error,
        syncedAt,
      }, {
        transaction: t,
      });

      const createMarketplaceAssignment = await MarketplaceAssignment.findOne({
        where: {
          marketItemId,
          type: MarketplaceAssignmentType.CreateMarketItem,
          status: AssignmentStatus.Success,
        },
        transaction: t,
      });
      if (createMarketplaceAssignment) {
        await createMarketplaceAssignment.update({
          status: AssignmentStatus.Error,
          data: {
            ...createMarketplaceAssignment.toJSON().data,
            syncedAt,
          },
        }, { transaction: t });
      }
    });
  }

  async syncEditMarketItem(contractMarketItem: ContractMarketItem, syncedAt: Date) {
    const {
      id: marketItemId, seller, tokenId, nftContract, price, minimum, tradeType,
    } = contractMarketItem;

    return MarketItem.sequelize.transaction(async (t) => {
      const editMarketplaceAssignment = await MarketplaceAssignment.create({
        userWalletId: seller,
        type: MarketplaceAssignmentType.EditMarketItem,
        marketItemId,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        data: {
          syncedAt,
        },
      }, {
        transaction: t,
      });

      return afterEditMarketItem(editMarketplaceAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        transaction: t,
      });
    });
  }

  async syncMarketItemsWithDatabase(job: Job) {
    try {
      const marketItems = await MarketItem.unscoped().findAll({
        where: {
          nftContract: this.nftContract,
          [Op.not]: {
            syncedAt: {
              [Op.not]: null,
            },
            [Op.or]: [{
              soldAt: {
                [Op.not]: null,
              },
            }, {
              canceledAt: {
                [Op.not]: null,
              },
            }],
          },
          updatedAt: {
            // needs some delay because the contract status changes sometime (usually a few seconds) after getting the receipt
            [Op.lte]: moment.utc().subtract(config.MARKETPLACE_SYNC_DURATION_MINUTES, 'minutes').toDate(),
          },
        },
        order: [['syncedAt', 'ASC']],
        limit: config.MARKETPLACE_SYNC_ITEM_LIMIT,
      });

      let numberOfMarketItemsSyncedWithDatabase = 0;
      for (const marketItem of marketItems) {
        const { id: marketItemId } = marketItem;

        try {
          await redisLock(`${config.lock.marketplace}/${marketItemId}`, 30 * 1000, async () => {
            // To skip pendings that happened after finding all market items
            const pendingMarketplaceAssignment = await MarketplaceAssignment.findOne({
              where: {
                marketItemId,
                type: [
                  MarketplaceAssignmentType.CreateMarketItem,
                  MarketplaceAssignmentType.EditMarketItem,
                  MarketplaceAssignmentType.CancelMarketItem,
                  MarketplaceAssignmentType.AutoCancelMarketItem,
                  MarketplaceAssignmentType.PurchaseMarketItem,
                  MarketplaceAssignmentType.FulfillOffer,
                ],
                [Op.or]: [{
                  status: AssignmentStatus.Pending,
                }, {
                  updatedAt: {
                    [Op.gte]: moment.utc().subtract(config.MARKETPLACE_SYNC_DURATION_MINUTES, 'minutes').toDate(),
                  },
                }],
              },
            });
            if (pendingMarketplaceAssignment) {
              return;
            }

            await marketItem.reload();

            const contractMarketItem = await fetchMarketItemById(marketItemId);
            const syncedAt = moment.utc().toDate();

            if (this.isSoldMismatch(marketItem, contractMarketItem)) {
              await this.syncSoldMarketItem(contractMarketItem, syncedAt);
            } else if (this.isNotSoldMismatch(marketItem, contractMarketItem)) {
              await this.syncNotSoldMarketItem(contractMarketItem, marketItem, syncedAt);
            } else if (this.isCanceledMismatch(marketItem, contractMarketItem)) {
              await this.syncCanceledMarketItem(contractMarketItem, syncedAt);
            } else if (this.isNotCanceledMismatch(marketItem, contractMarketItem)) {
              await this.syncNotCanceledMarketItem(contractMarketItem, marketItem, syncedAt);
            } else if (this.isCreatedMismatch(marketItem, contractMarketItem)) {
              await this.syncCreatedMarketItem(contractMarketItem, syncedAt);
            } else if (this.isNotCreatedMismatch(marketItem, contractMarketItem)) {
              await this.syncNotCreatedMarketItem(contractMarketItem, marketItem, syncedAt);
            } else if (this.isEditMarketItemMismatch(marketItem, contractMarketItem)) {
              await this.syncEditMarketItem(contractMarketItem, syncedAt);
            } else {
              await marketItem.update({
                syncedAt,
              });
            }
          });

          numberOfMarketItemsSyncedWithDatabase += 1;
        } catch (err) {
          log.error({
            func: 'syncMarketItemsWithDatabase',
            marketItemId,
            err,
          }, `syncMarketItemsWithDatabase Error For MarketItem ${marketItemId}`);

          await job.log(`syncMarketItemsWithDatabase Error For Market Item ${marketItemId}: ${err}`);
        }
      }

      await job.update({
        numberOfMarketItemsSyncedWithDatabase,
      });

      log.info({
        func: 'syncMarketItemsWithDatabase',
        nftContract: this.nftContract,
        contractType: this.contractType,
        numberOfMarketItemsSyncedWithDatabase,
      }, 'syncMarketItemsWithDatabase Finish');
    } catch (err) {
      log.error({
        func: 'syncMarketItemsWithDatabase',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncMarketItemsWithDatabase Error');

      await job.log(`syncMarketItemsWithDatabase Error ${err}`);
    }
  }

  async syncWithDatabase(job: Job) {
    // To sync the wrong transactions that the transaction status changed later on, or transactions done partially on contract
    await this.syncTradeOffersWithDatabase(job);
    await this.syncMarketItemsWithDatabase(job);
  }

  async createMissingMarketItem(contractMarketItem: ContractMarketItem, transaction: Sequelize.Transaction) {
    try {
      const {
        id,
        nftContract,
        tokenId,
        tradeType,
        seller,
        price,
        minimum,
      } = contractMarketItem;

      const tradePreference = await getTradePreferenceForTradeType({
        nftContract, tokenId, tradeType,
      });

      const sellerUserWallet = await UserWallet.findByPk(seller);
      if (!sellerUserWallet) {
        await createUserWallet(seller, transaction);
      }

      const assignmentType = MarketplaceAssignmentType.CreateMarketItem;
      await MarketItem.create({
        id,
        seller,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        tradePreferenceId: tradePreference?.id,
        assignmentType,
        assignmentStatus: AssignmentStatus.Pending,
      }, {
        transaction,
      });

      const syncedAt = moment.utc().toDate();
      const createMarketplaceAssignment = await MarketplaceAssignment.create({
        userWalletId: seller,
        type: assignmentType,
        marketItemId: id,
        nftContract,
        tokenId,
        price,
        minimum,
        tradeType,
        data: {
          syncedAt,
        },
      }, {
        transaction,
      });

      await afterCreateMarketItem(createMarketplaceAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        transaction,
      });
    } catch (err) {
      log.error({
        func: 'createMissingMarketItem',
        marketItemId: contractMarketItem?.id,
        err,
      }, 'createMissingMarketItem Error');

      throw err;
    }
  }

  async createMissingTradeOffer(contractTradeOffer: ContractTradeOffer, tokenId: number, transaction: Sequelize.Transaction) {
    try {
      const {
        id,
        marketItemId,
        offerMaker,
        nftContract,
        tokensAttached,
        price,
      } = contractTradeOffer;

      const offerMakerUserWallet = await UserWallet.findByPk(offerMaker);
      if (!offerMakerUserWallet) {
        await createUserWallet(offerMaker, transaction);
      }

      const assignmentType = MarketplaceAssignmentType.MakeOffer;
      await TradeOffer.create({
        id,
        marketItemId,
        offerMaker,
        nftContract,
        tokensAttached,
        price,
        assignmentType,
        assignmentStatus: AssignmentStatus.Pending,
      }, {
        transaction,
      });

      const syncedAt = moment.utc().toDate();
      const editOfferAssignment = await MarketplaceAssignment.create({
        userWalletId: offerMaker,
        type: MarketplaceAssignmentType.MakeOffer,
        marketItemId,
        tokenId,
        tradeOfferId: id,
        nftContract,
        tokensAttached,
        price,
        data: {
          syncedAt,
        },
      }, {
        transaction,
      });

      await afterMakeOffer(editOfferAssignment, {
        paidStatus: TransactionPaidStatus.Paid,
        syncedAt,
        transaction,
      });
    } catch (err) {
      log.error({
        func: 'createMissingTradeOffer',
        tradeOfferId: contractTradeOffer.id,
        err,
      }, 'createMissingTradeOffer Error');

      throw err;
    }
  }

  async syncTradeOffersWithContract(job: Job) {
    try {
      const { rows: activeTradeOffers } = await fetchActiveTradeOffers(0, config.MARKETPLACE_SYNC_ITEM_LIMIT);
      let numberOfTradeOffersSyncedWithContract = 0;
      for (const contractTradeOffer of activeTradeOffers) {
        const { id: tradeOfferId, marketItemId } = contractTradeOffer;
        const tradeOffer = await TradeOffer.unscoped().findByPk(tradeOfferId);
        if (!tradeOffer) {
          const contractMarketItem = await fetchMarketItemById(marketItemId);
          if (contractMarketItem.nftContract !== this.nftContract) {
            continue;
          }

          await TradeOffer.sequelize.transaction(async (t) => {
            // Add missing market item for the trade offer
            const marketItem = await MarketItem.unscoped().findByPk(marketItemId);
            let tokenId = marketItem?.tokenId;

            if (!marketItem) {
              tokenId = contractMarketItem.tokenId;
              await this.createMissingMarketItem(contractMarketItem, t);
            }

            await this.createMissingTradeOffer(contractTradeOffer, tokenId, t);
          });

          numberOfTradeOffersSyncedWithContract += 1;
        }
      }

      await job.update({
        numberOfTradeOffersSyncedWithContract,
      });

      log.info({
        func: 'syncTradeOffersWithContract',
        nftContract: this.nftContract,
        contractType: this.contractType,
        numberOfTradeOffersSyncedWithContract,
      }, 'syncTradeOffersWithContract Finish');
    } catch (err) {
      log.error({
        func: 'syncTradeOffersWithContract',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncTradeOffersWithContract Error');

      await job.log(`syncTradeOffersWithContract Error ${err}`);
    }
  }

  async syncMarketItemsWithContract(job: Job) {
    try {
      const { rows: activeMarketItems } = await fetchActiveMarketItems(0, config.MARKETPLACE_SYNC_ITEM_LIMIT);
      let numberOfMarketItemsSyncedWithContract = 0;
      for (const contractMarketItem of activeMarketItems) {
        const { id: marketItemId, nftContract } = contractMarketItem;
        if (nftContract !== this.nftContract) {
          continue;
        }

        const marketItem = await MarketItem.unscoped().findByPk(marketItemId);
        if (!marketItem) {
          await MarketItem.sequelize.transaction(async (t) => this.createMissingMarketItem(contractMarketItem, t));
          numberOfMarketItemsSyncedWithContract += 1;
        }
      }

      await job.update({
        numberOfMarketItemsSyncedWithContract,
      });

      log.info({
        func: 'syncMarketItemsWithContract',
        nftContract: this.nftContract,
        contractType: this.contractType,
        numberOfMarketItemsSyncedWithContract,
      }, 'syncMarketItemsWithContract Finish');
    } catch (err) {
      log.error({
        func: 'syncMarketItemsWithContract',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncMarketItemsWithContract Error');

      await job.log(`syncMarketItemsWithContract Error ${err}`);
    }
  }

  async syncWithContract(job: Job) {
    // To sync the missing transactions done on the contract directly
    // TODO: Disable this and use the coupon to create market item and trade offer if alchemy rate limit happens
    await this.syncTradeOffersWithContract(job);
    await this.syncMarketItemsWithContract(job);
  }

  async syncTransferWithPolygonScan(sale: any) {
    const {
      nftContract, tokenId, transactionHash, nonce, from, to, quantity,
    } = sale;
    const syncedAt = moment.utc().toDate();

    // check with the contract market item
    const marketItem = await MarketItem.scope(['defaultScope', 'active']).findOne({
      where: {
        nftContract,
        tokenId,
        seller: from,
      },
    });
    const contractMarketItem = marketItem && await fetchMarketItemById(marketItem.id);
    if (contractMarketItem?.soldAt) {
      // Should be synced on syncMarketItemsWithDatabase
      return;
    }

    await MarketplaceAssignment.sequelize.transaction(async (t) => {
      await MarketplaceAssignment.create({
        userWalletId: from,
        nftContract,
        tokenId,
        transactionHash,
        nonce,
        type: MarketplaceAssignmentType.Transfer,
        status: AssignmentStatus.Success,
        paidStatus: TransactionPaidStatus.Paid,
        quantity,
        data: {
          from,
          to,
          syncedAt,
        },
      }, { transaction: t });

      if (marketItem) {
        await markMarketItemToCancel(nftContract, tokenId, t);
      }
    });
  }

  abstract syncChickenClothingAfterTransfer({ tokenId, from }: { tokenId: number, from: string }, transaction: Sequelize.Transaction): Promise<void>;

  async syncWithPolygonScan(job: Job, sales: any[]) {
    // To sync the missing token transfer transactions done on opensea or on the contract directly
    try {
      if (!sales) {
        await job.log('syncWithPolygonScan, there are no sales fetched');
        return;
      }

      let numberOfSalesSynced = 0;
      for (const sale of sales) {
        const {
          nftContract, tokenId, transactionHash, nonce, from, to, timestamp,
        } = sale;

        // to prevent race condition and transaction status change
        if (moment.utc(timestamp).isAfter(moment.utc().subtract(config.MARKETPLACE_SYNC_DURATION_MINUTES, 'minutes'))
          || moment.utc(timestamp).isBefore(moment.utc().subtract(24, 'hours'))) {
          continue;
        }

        await Chicken.sequelize.transaction(async (t) => this.syncChickenClothingAfterTransfer({ tokenId, from }, t));

        const marketplaceAssignmentWithHash = await MarketplaceAssignment.findOne({
          where: {
            transactionHash,
            type: [MarketplaceAssignmentType.PurchaseMarketItem, MarketplaceAssignmentType.FulfillOffer, MarketplaceAssignmentType.Transfer],
            nftContract,
            tokenId,
            userWalletId: [from, to],
            nonce,
          },
        });
        if (marketplaceAssignmentWithHash) {
          continue;
        }

        const marketplaceAssignmentWithoutHash = await MarketplaceAssignment.findOne({
          where: {
            type: [MarketplaceAssignmentType.PurchaseMarketItem, MarketplaceAssignmentType.FulfillOffer],
            nftContract,
            tokenId,
            userWalletId: [from, to],
            transactionHash: null,
          },
        });
        if (marketplaceAssignmentWithoutHash) {
          await marketplaceAssignmentWithoutHash.update({
            transactionHash,
            nonce,
          });

          log.info({
            func: 'syncWithPolygonScan',
            tokenId,
            marketplaceAssignmentId: marketplaceAssignmentWithoutHash.id,
            sale,
          }, 'Sync purchase or fulfill offer');

          numberOfSalesSynced += 1;
          continue;
        }

        // sale done on opensea or somewhere else
        await this.syncTransferWithPolygonScan(sale);
        numberOfSalesSynced += 1;

        log.info({
          func: 'syncWithPolygonScan',
          tokenId,
          sale,
        }, 'Sync transfer with polygonscan');
      }

      await job.update({
        numberOfSalesSynced,
      });

      log.info({
        func: 'syncWithPolygonScan',
        nftContract: this.nftContract,
        contractType: this.contractType,
        numberOfSalesSynced,
      }, 'syncWithPolygonScan Finish');
    } catch (err) {
      log.error({
        func: 'syncWithPolygonScan',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncWithPolygonScan Error');

      await job.log(`syncWithPolygonScan Error ${err}`);
    }
  }

  abstract getLastSales(): Promise<any[]>;

  async fetchSales() {
    const lastSales = await this.getLastSales().catch((err) => {
      log.error({
        func: 'fetchSales',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'fetchSales Error');

      return [];
    });

    const cachedSalesString = await redisGetAsync(this.redisCacheKey);
    const cachedSales = (cachedSalesString && JSON.parse(cachedSalesString)) || [];
    const sales = _.unionWith([
      ...lastSales,
      ...cachedSales,
    ], (a, b) => toChecksumAddress(a.nftContract) === toChecksumAddress(b.nftContract)
      && a.transactionHash === b.transactionHash
      && a.nonce === b.nonce
      && toChecksumAddress(a.from) === toChecksumAddress(b.from)
      && toChecksumAddress(a.to) === toChecksumAddress(b.to)
      && a.tokenId === b.tokenId);

    return sales;
  }

  async syncMarketplace(job: Job) {
    try {
      await job.progress(0);

      // get the last sales beforehand to avoid treating contract transactions as opensea ones, do not throw an exception not to block the following jobs
      const redisClient = redisConnect();
      const sales = await this.fetchSales();

      const isMarketplaceSync = await isMarketplaceSyncEnabled();
      if (!isMarketplaceSync) {
        await job.progress(100);
        await job.log('Marketplace sync disabled, postpone syncMarketplace');

        log.info({
          func: 'syncMarketplace',
          nftContract: this.nftContract,
          contractType: this.contractType,
        }, 'Marketplace sync disabled, postpone syncMarketplace');

        return;
      }

      const isDeployingSetting = await isDeploying();
      if (isDeployingSetting) {
        // cache sales on redis to resume after deployment
        redisClient.set(this.redisCacheKey, JSON.stringify(sales), 'EX', 1 * 3600); // 1 hour

        await job.progress(100);
        await job.log('Deployment is in progress, postpone syncMarketplace');

        log.info({
          func: 'syncMarketplace',
          nftContract: this.nftContract,
          contractType: this.contractType,
        }, 'Deployment is in progress, postpone syncMarketplace');

        return;
      }

      await this.syncWithDatabase(job);
      await job.progress(33.33);

      await this.syncWithContract(job);
      await job.progress(66.66);

      await this.syncWithPolygonScan(job, sales);
      await job.progress(100);

      // clear cache
      redisClient.del(this.redisCacheKey);
    } catch (err) {
      log.error({
        func: 'syncMarketplace',
        nftContract: this.nftContract,
        contractType: this.contractType,
        err,
      }, 'syncMarketplace Error');

      await job.log(`syncMarketplace Error ${err}`);
    }
  }
}
