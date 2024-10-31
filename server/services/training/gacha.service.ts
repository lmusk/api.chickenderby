import * as express from 'express';
import Sequelize from 'sequelize';

import { UserWallet } from '../../sequelize/models/UserWallet';
import { TrainingPartner } from '../../sequelize/models/TrainingPartner';
import { GachaPullMode, TrainingPartnerRarity } from '../../types';
import { gachaPullSchema } from '../../validation';
import { redisLock } from '../redisLock';
import config from '../../config';
import { UserWalletTrainingPartner } from '../../sequelize/models/UserWalletTrainingPartner';
import { log } from '../../utils';

interface IGachaPullCost {
  goldNuggets: number;
  numberOfTrainingPartners: number;
}

const gachaPullConfig: Record<GachaPullMode, IGachaPullCost> = {
  [GachaPullMode.SinglePull]: {
    goldNuggets: 150,
    numberOfTrainingPartners: 1,
  },
  [GachaPullMode.TenPull]: {
    goldNuggets: 1500,
    numberOfTrainingPartners: 10,
  },
  [GachaPullMode.SpecialPull]: {
    goldNuggets: 1500,
    numberOfTrainingPartners: 10,
  },
};

interface IrarityRateConfig {
  highlightRate: number;
  normalRate: number;
}

const rarityRateConfig: Record<TrainingPartnerRarity, IrarityRateConfig> = {
  [TrainingPartnerRarity.S]: {
    highlightRate: 0,
    normalRate: .79,
  },
  [TrainingPartnerRarity.Rs]: {
    highlightRate: 1 / 12,
    normalRate: .18,
  },
  [TrainingPartnerRarity.SRs]: {
    highlightRate: 1 / 4,
    normalRate: .03,
  },
};

export class GachaService {
  private static instance: GachaService;

  static getInstance() {
    if (!GachaService.instance) {
      GachaService.instance = new GachaService();
    }

    return GachaService.instance;
  }

  private async getLastPullDate(userWalletId: string, mode: GachaPullMode) {
    const userWalletTrainingPartner = await UserWalletTrainingPartner.findOne({
      where: {
        userWalletId,
        mode,
      },
      order: [['id', 'DESC']],
    });

    return userWalletTrainingPartner?.createdAt;
  }

  private async validate(req: express.Request) {
    const userWallet = req.user as UserWallet;

    const schemaResult = await gachaPullSchema.validateAsync(req.body);
    const mode = schemaResult.mode as GachaPullMode;

    // TODO: disable special pull for now
    if (!Object.values(GachaPullMode).includes(mode) || mode === GachaPullMode.SpecialPull) {
      throw new Error('Invalid gacha pull mode');
    }

    await userWallet.reload();

    /* disable special pull for now
    if (mode === GachaPullMode.SpecialPull) {
      const lastPullDate = await this.getLastPullDate(userWallet.id, mode);
      if (lastPullDate && moment.utc().isSame(moment.utc(lastPullDate), 'date')) {
        throw new Error('You already pulled this gacha, please try again tomorrow');
      }
    }
    */

    const { goldNuggets } = gachaPullConfig[mode];
    if (userWallet.goldNuggets < goldNuggets) {
      throw new Error(`You have insufficient Gold Nuggets (${userWallet.goldNuggets}) for this pull (${goldNuggets} Gold Nuggets required).`);
    }

    return {
      userWallet,
      mode,
    };
  }

  private getRarity() {
    const rarities = Object.keys(rarityRateConfig);

    let prevRarityRate = 0;
    const nomralRarityRates = rarities.map((rarity, i) => {
      const currentRarity = rarity as TrainingPartnerRarity;
      const currentRarityRate = rarityRateConfig[currentRarity]?.normalRate || 0;

      const min = prevRarityRate;
      const max = prevRarityRate + currentRarityRate;

      prevRarityRate = max;

      return {
        rarity: currentRarity,
        min,
        max,
      };
    });

    const percent = Math.random();

    log.info({
      func: `${GachaService.name}/${this.getRarity.name}`,
      nomralRarityRates,
      percent,
    }, 'Get Rarity Start');

    const normalRarityRate = nomralRarityRates.find((rarityRate) => percent >= rarityRate.min && percent < rarityRate.max);
    return normalRarityRate.rarity;
  }

  private isHighlightedRarity(rarity: TrainingPartnerRarity) {
    const highlightRate = rarityRateConfig[rarity].highlightRate;
    const percent = Math.random();

    // exclude 0
    return percent < highlightRate;
  }

  private async singlePull(userWalletId: string, attrsOverride: {
    rarity?: TrainingPartnerRarity;
    mode: GachaPullMode;
  }, t: Sequelize.Transaction) {
    const rarity = attrsOverride?.rarity || this.getRarity();
    const isHighlighted = this.isHighlightedRarity(rarity);

    const where: Sequelize.WhereOptions<TrainingPartner> = {
      rarity,
    };
    if (isHighlighted) {
      const numberOfHighlightedTPs = await TrainingPartner.count({
        where: {
          ...where,
          isHighlighted: true,
        },
      });

      if (numberOfHighlightedTPs > 0) {
        where.isHighlighted = true;
      }
    }

    const trainingPartners = await TrainingPartner.findAll({
      where,
    });
    const index = Math.floor(Math.random() * trainingPartners.length);
    const trainingPartner = trainingPartners[index];

    await UserWalletTrainingPartner.create({
      userWalletId,
      trainingPartnerId: trainingPartner.id,
      currentMaxLevel: trainingPartner.currentMaxLevel,
      mode: attrsOverride?.mode || GachaPullMode.SinglePull,
    }, {
      transaction: t,
    });

    return trainingPartner;
  }

  private async specialPull(userWalletId: string, t: Sequelize.Transaction) {
    const { numberOfTrainingPartners } = gachaPullConfig[GachaPullMode.SpecialPull];
    const trainingPartners: TrainingPartner[] = [];

    for (let i = 0; i < numberOfTrainingPartners; i += 1) {
      const rarityOverride = i === numberOfTrainingPartners - 1 && TrainingPartnerRarity.SRs;
      const trainingPartner = await this.singlePull(userWalletId, {
        rarity: rarityOverride,
        mode: GachaPullMode.SpecialPull,
      }, t);
      trainingPartners.push(trainingPartner);
    }

    return trainingPartners;
  }

  private async tenPull(userWalletId: string, t: Sequelize.Transaction) {
    const { numberOfTrainingPartners } = gachaPullConfig[GachaPullMode.TenPull];
    const trainingPartners: TrainingPartner[] = [];

    for (let i = 0; i < numberOfTrainingPartners; i += 1) {
      const trainingPartner = await this.singlePull(userWalletId, {
        mode: GachaPullMode.TenPull,
      }, t);
      trainingPartners.push(trainingPartner);
    }

    return trainingPartners;
  }

  private async deductGoldNuggets(userWallet: UserWallet, mode: GachaPullMode, t: Sequelize.Transaction) {
    const { goldNuggets } = gachaPullConfig[mode];
    return userWallet.decrement('goldNuggets', {
      by: goldNuggets,
      transaction: t,
    });
  }

  async pull(req: express.Request) {
    return redisLock([`${config.lock.training.gachaPull}/${req.user.id}`], 30 * 1000, async () => {
      return UserWalletTrainingPartner.sequelize.transaction(async (t) => {
        const {
          userWallet,
          mode,
        } = await this.validate(req);

        await this.deductGoldNuggets(userWallet, mode, t);

        switch (mode) {
          case GachaPullMode.SinglePull:
          {
            const trainingPartner = await this.singlePull(userWallet.id, null, t);
            return [trainingPartner];
          }
          case GachaPullMode.TenPull:
            return this.tenPull(userWallet.id, t);
          /*
          case GachaPullMode.SpecialPull:
            return this.specialPull(userWallet.id, t);
            */
          default:
            return null;
        }
      });
    });
  }
}
