/* eslint-disable class-methods-use-this */
// Dependencies
import Sequelize from 'sequelize';

// Config
import config from '../../config';

// Models
import { ChickenClothing } from '../../sequelize/models/ChickenClothing';
import { Chicken } from '../../sequelize/models/Chicken';

// Services
import { toChecksumAddress } from '../contracts/web3Service';
import { getLastChickenSales } from '../contracts/polygonscanService';
import { getOwnerOfChicken } from '../contracts/chickenContractService';
import { MarketplaceBaseSyncService } from './marketplaceBaseSyncService';
import { deleteChickenClothingImage } from '../chickenService';

// Types
import { ContractType } from '../../types/contracts/contractType';

export class MarketplaceChickenSyncService extends MarketplaceBaseSyncService {
  static singletonInstance: MarketplaceChickenSyncService = null;

  constructor() {
    super(config.CHICKEN_CONTRACT.address, ContractType.Chicken, config.MARKETPLACE_CHICKEN_SALES_REDIS_KEY);
  }

  static sharedInstance() {
    if (!this.singletonInstance) {
      this.singletonInstance = new MarketplaceChickenSyncService();
    }

    return this.singletonInstance;
  }

  async getLastSales() {
    return getLastChickenSales(1, config.MARKETPLACE_SYNC_ITEM_LIMIT);
  }

  // eslint-disable-next-line no-unused-vars
  async syncChickenClothingAfterTransfer({ tokenId, from }: { tokenId: number, from: string }, transaction: Sequelize.Transaction) {
    const chickenClothings = await ChickenClothing.findAll({
      where: {
        chickenId: tokenId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (chickenClothings.length === 0) {
      return;
    }

    const ownerAddress = await getOwnerOfChicken(tokenId);
    for (const chickenClothing of chickenClothings) {
      const { userWalletId } = chickenClothing;
      if (toChecksumAddress(ownerAddress) !== toChecksumAddress(userWalletId)) {
        await chickenClothing.destroy({
          transaction,
        });
      }
    }

    const chicken = await Chicken.findByPk(tokenId, {
      transaction,
    });
    await deleteChickenClothingImage(chicken, transaction);
  }
}
