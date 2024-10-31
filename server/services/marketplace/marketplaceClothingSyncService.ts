/* eslint-disable class-methods-use-this */
import Sequelize from 'sequelize';
import { Job } from 'bull';

// Config
import config from '../../config';

// Models
import { ChickenClothing } from '../../sequelize/models/ChickenClothing';

// Services
import { getLastClothingSales } from '../contracts/polygonscanService';
import { getClothingCountByUserWalletId } from '../contracts/clothingContractService';
import { MarketplaceBaseSyncService } from './marketplaceBaseSyncService';
import { regenerateChickenClothingImage } from '../chickenService';

// Types
import { ContractType } from '../../types/contracts/contractType';

export class MarketplaceClothingSyncService extends MarketplaceBaseSyncService {
  static singletonInstance: MarketplaceClothingSyncService = null;

  constructor() {
    super(config.CLOTHING_CONTRACT.address, ContractType.Clothing, config.MARKETPLACE_CLOTHING_SALES_REDIS_KEY);
  }

  static sharedInstance() {
    if (!this.singletonInstance) {
      this.singletonInstance = new MarketplaceClothingSyncService();
    }

    return this.singletonInstance;
  }

  async getLastSales() {
    return getLastClothingSales(1, config.MARKETPLACE_SYNC_ITEM_LIMIT);
  }

  // eslint-disable-next-line no-unused-vars
  async syncWithDatabase(job: Job) {
    // TODO: remove this after supporting wearables on marketplace
  }

  // eslint-disable-next-line no-unused-vars
  async syncWithContract(job: Job) {
    // TODO: remove this after supporting wearables on marketplace
  }

  async syncChickenClothingAfterTransfer({ tokenId, from }: { tokenId: number, from: string }, transaction: Sequelize.Transaction) {
    const chickenClothings = await ChickenClothing.findAll({
      where: {
        userWalletId: from,
        clothingId: tokenId,
      },
      order: [['updatedAt', 'ASC']],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (chickenClothings.length === 0) {
      return;
    }

    const numberOfClothings = await getClothingCountByUserWalletId(from, tokenId);
    const numberOfClothingsToDelete = chickenClothings.length - numberOfClothings;
    if (numberOfClothingsToDelete <= 0) {
      return;
    }

    const chickenIdsToRegenerate: number[] = [];
    for (let i = 0; i < numberOfClothingsToDelete; i += 1) {
      const chickenClothing = chickenClothings[i];

      chickenIdsToRegenerate.push(chickenClothing.chickenId);
      await chickenClothing.destroy({ transaction });
    }

    for (const chickenId of chickenIdsToRegenerate) {
      await regenerateChickenClothingImage(chickenId, transaction);
    }
  }
}
