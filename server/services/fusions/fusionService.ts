// Dependencies
import * as express from 'express';
import Sequelize from 'sequelize';
import * as _ from 'lodash';
import { Job } from 'bull';
import { AlchemySubscription } from 'alchemy-sdk';

// Config
import config from '../../config';

// Models
import { UserWallet } from '../../sequelize/models/UserWallet';
import { FusionAssignment } from '../../sequelize/models/FusionAssignment';
import { Chicken } from '../../sequelize/models/Chicken';
import { FusionPrice } from '../../sequelize/models/FusionPrice';
import { Transaction } from '../../sequelize/models/Transaction';
import { ChickenClothing } from '../../sequelize/models/ChickenClothing';
import { ChickenIdPool } from '../../sequelize/models/ChickenIdPool';

// Services
import { checkBetaUserOnly, checkDeployment, isDeploying } from '../settingService';
import { checkChickenOwnership, deleteChickenClothingImage, generateChickenImage, checkChickenStatus } from '../chickenService';
import { getFusionContract, isAllTokensApproved } from '../contracts/web3Service';
import { balanceOf, generateCoupon, estimateGasLimitForFuse } from '../contracts/fusionContractService';
import { checkBlackList } from '../blackListService';
import { getTransactionByHash, subscribeAlchemy } from '../contracts/alchemyService';
import { redisLock } from '../redisLock';
import { checkFusionTransaction } from '../contracts/fusionContractService';
import { markMarketItemToCancel } from '../marketplace/marketplaceService';
import { getPeckingOrder } from '../peckingOrderService';

// Types
import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import { FusionLockedTraits } from '../../types/fusion/lockedTraits';
import { FusionAlphaTrait } from '../../types/fusion/lockedTraits';
import { FusionBetaTrait } from '../../types/fusion/lockedTraits';
import { FusionGammaTrait } from '../../types/fusion/lockedTraits';
import { ChickenTraitKey } from '../../types/chickens/chickenTrait.type';
import { ValueWeightPair } from '../../types/shared/valueWeight';
import { ChickenBaseBody } from '../../types/chickens/chickenBaseBody';
import { ChickenHeritage } from '../../types/chickens/chickenHeritage';
import { Coupon } from '../../types/coupon/coupon';
import { ChickenBeakAccessory } from '../../types/chickens/chickenBeakAccessory';
import { ChickenEyesType } from '../../types/chickens/chickenEyesType';
import { ChickenLegs } from '../../types/chickens/chickenLegs';
import { ChickenGender } from '../../types/chickens/chickenGender';
import { ChickenCombColorAdditional } from '../../types/chickens/chickenCombColor';
import { ChickenBeakColor } from '../../types/chickens/chickenBeakColor';
import { ChickenTalentPreference } from '../../types/chickens/chickenTalentPreference';
import { ChickenStripes } from '../../types/chickens/chickenStripes';
import { ChickenWattleColor } from '../../types/chickens/chickenWattleColor';
import { RaceDistanceType } from '../../types/races/raceDistanceType';
import { ChickenStock } from '../../types/chickens/chickenStock';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { TransactionCategory } from '../../types/transactions/transactionCategory';
import { TransactionType } from '../../types/transactions/transactionType';
import { ChickenTalent } from '../../types/chickens/chickenTalent';
import { ChickenStatus } from '../../types/chickens/chickenStatus';
import { ChickenIdPoolStatus } from '../../types/chickenIdPools/chickenIdPoolStatus';

// Schemas
import { fuseSchema } from '../../validation/validationSchemas';
import { getLastChickenId } from './chickenIdPoolService';

// Utils
import { log, getRandomValueFromWeight, sleep } from '../../utils';

export class FusionService {
  chickenData: Partial<Chicken> = {};

  constructor(
    public userWalletId: string,
    public materialChickens: Chicken[],
    public serums: number,
    public lockedTraits: FusionLockedTraits,
    public fusedChickenId: number,
    public gasLimit: number,
    public coupon: Coupon,
    public fusionAssignment?: FusionAssignment,
  ) {
  }

  static async calculateFusionPrice(lockedTraits: FusionLockedTraits) {
    let serums = config.DEFAULT_FUSION_PRICE;

    if (!lockedTraits?.alpha && !lockedTraits?.beta && !lockedTraits?.gamma) {
      return serums;
    }

    const allLockedTraits = Object.values(lockedTraits) as {
      chickenId: number;
      trait: FusionAlphaTrait | FusionBetaTrait | FusionGammaTrait;
    }[];

    for (const lockedTrait of allLockedTraits) {
      const { chickenId, trait } = lockedTrait;
      const chicken = chickenId && await Chicken.findByPk(chickenId);
      if (!chicken) {
        throw Error(`Chicken not found with tokenId - ${chickenId}`);
      }

      const chickenTrait = lockedTrait.trait === FusionBetaTrait.CombWattleColor ? 'combColor' : lockedTrait.trait;
      const value = (Object.values(FusionGammaTrait).includes(trait as FusionGammaTrait) || (trait === FusionAlphaTrait.Stripes && chicken.stripes)) ? 'any' : chicken[chickenTrait];

      const fusionPrice = await FusionPrice.findOne({
        where: {
          trait,
          value,
        },
      });
      if (!fusionPrice) {
        throw new Error(`Fusion price is not available for ${trait} - ${value}`);
      }

      serums += fusionPrice.serums;
    }

    return serums;
  }

  static async getAvailableFusionPrices(materialChickenIds: string[]) {
    const allPrices: Record<string, Array<{
      trait: string;
      value: any;
      serums: number;
    }>> = {};

    for (const materialChickenId of materialChickenIds) {
      const chicken = await Chicken.findByPk(materialChickenId);
      if (!chicken) {
        throw new Error(`Material chicken not found with tokenId - ${materialChickenId}`);
      }

      const allTraits = [
        ...Object.values(FusionAlphaTrait),
        ...Object.values(FusionBetaTrait),
        ...Object.values(FusionGammaTrait),
      ];

      const prices: {
        trait: string;
        value: any;
        serums: number;
      }[] = [];

      for (const trait of allTraits) {
        const chickenTrait = trait === FusionBetaTrait.CombWattleColor ? 'combColor' : trait;
        const value = (Object.values(FusionGammaTrait).includes(trait as FusionGammaTrait) || (trait === FusionAlphaTrait.Stripes && chicken.stripes)) ? 'any' : chicken[chickenTrait];

        const fusionPrice = await FusionPrice.findOne({
          where: {
            trait,
            value,
          },
        });
        if (!fusionPrice) {
          throw new Error(`Fusion price is not available for ${trait} - ${value}`);
        }

        if (chickenTrait === 'combColor') {
          prices.push({
            trait,
            value: `${chicken.combColor}/${chicken.wattleColor}`,
            serums: fusionPrice.serums,
          });
        } else {
          prices.push({
            trait,
            value,
            serums: fusionPrice.serums,
          });
        }
      }

      allPrices[materialChickenId] = prices;
    }

    return allPrices;
  }

  checkLockedTraits() {
    if (!this.lockedTraits?.alpha && !this.lockedTraits?.beta && !this.lockedTraits?.gamma) {
      return;
    }

    const materialChickenIds = this.materialChickens.map(chicken => chicken.id);
    if (
      (this.lockedTraits.alpha?.chickenId && !materialChickenIds.includes(this.lockedTraits.alpha?.chickenId)) ||
      (this.lockedTraits.beta?.chickenId && !materialChickenIds.includes(this.lockedTraits.beta?.chickenId)) ||
      (this.lockedTraits.gamma?.chickenId && !materialChickenIds.includes(this.lockedTraits.gamma?.chickenId))
    ) {
      throw new Error('Invalid material chicken ID for locked traits');
    }

    if (this.lockedTraits.alpha?.trait === FusionAlphaTrait.Talent && this.lockedTraits.beta?.trait === FusionBetaTrait.Gender) {
      const alphaChicken = this.materialChickens.find((chicken) => chicken.id === this.lockedTraits.alpha.chickenId);
      const betaChicken = this.materialChickens.find((chicken) => chicken.id === this.lockedTraits.beta.chickenId);
      if (alphaChicken.talent === ChickenTalent.BlueEgg && betaChicken.gender === ChickenGender.Rooster) {
        throw new Error('Rooster can\'t have Blue Egg talent');
      }
    }

    if (this.lockedTraits.beta?.trait === FusionBetaTrait.BeakColor && this.lockedTraits.gamma?.trait === FusionGammaTrait.TalentPreference) {
      const materialChicken = this.materialChickens.find((chicken) => chicken.id === this.lockedTraits.beta.chickenId);
      const newBeakColors = [ChickenBeakColor.Robot, ChickenBeakColor.Glitter, ChickenBeakColor.Falcon, ChickenBeakColor.Dragon];
      if (newBeakColors.includes(materialChicken.beakColor)) {
        throw new Error('Talent preference can\'t be locked with either beak color of Robot, Glitter, Falcon, or Dragon together');
      }
    }

    if (this.lockedTraits.alpha?.trait === FusionAlphaTrait.Stripes && this.lockedTraits.beta?.trait === FusionBetaTrait.BaseBody) {
      const alphaChicken = this.materialChickens.find((chicken) => chicken.id === this.lockedTraits.alpha.chickenId);
      const betaChicken = this.materialChickens.find((chicken) => chicken.id === this.lockedTraits.beta.chickenId);
      if (alphaChicken.stripes !== null && [ChickenBaseBody.Robot, ChickenBaseBody.Classic, ChickenBaseBody.Runic].includes(betaChicken.baseBody)) {
        throw new Error('Robot, Classic, Runic base bodies can\'t be locked with stripes');
      }
    }
  }

  async checkFusionPrice() {
    const fusionPrice = await FusionService.calculateFusionPrice(this.lockedTraits);
    if (fusionPrice !== this.serums) {
      throw new Error(`Fusion price mismatch, actual price - ${fusionPrice} serums / estimated price - ${this.serums} serums`);
    }
  }

  static async checkFusionAssignment(req: express.Request, transaction?: Sequelize.Transaction) {
    const { id: userWalletId } = req.user as UserWallet;

    // check if deployment is in progress
    await checkDeployment();

    // check beta user enabled
    await checkBetaUserOnly(userWalletId, 'Sorry, fusion is currently limited to beta users.');

    const numberOfPendingAssignments = await FusionAssignment.count({
      where: {
        userWalletId,
        status: AssignmentStatus.Pending,
      },
    });
    if (numberOfPendingAssignments > 0) {
      throw new Error('You currently have a fusion transaction pending.');
    }

    const schemaResult = await fuseSchema.validateAsync({
      ...req.body,
      ...req.params,
    });
    const { materialChickenIds, serums, lockedTraits, fusedChickenId, gasLimit, coupon } = schemaResult;

    if (materialChickenIds?.length !== 2) {
      throw new Error('Just pass 2 material chicken Ids');
    }

    const materialChicken1 = await Chicken.unscoped().findByPk(materialChickenIds[0]);
    if (!materialChicken1) {
      throw new Error(`Chicken not found with tokenId - ${materialChickenIds[0]}`);
    }

    const materialChicken2 = await Chicken.unscoped().findByPk(materialChickenIds[1]);
    if (!materialChicken2) {
      throw new Error(`Chicken not found with tokenId - ${materialChickenIds[1]}`);
    }

    const fusionService = new FusionService(userWalletId, [materialChicken1, materialChicken2], serums, lockedTraits, fusedChickenId, gasLimit, coupon);

    fusionService.checkLockedTraits();
    await fusionService.checkFusionPrice();

    await checkBlackList(config.CHICKEN_CONTRACT.address, materialChickenIds[0]);
    await checkBlackList(config.CHICKEN_CONTRACT.address, materialChickenIds[1]);

    await checkChickenStatus(materialChickenIds[0]);
    await checkChickenStatus(materialChickenIds[1]);

    await checkChickenOwnership(userWalletId, materialChickenIds[0], false);
    await checkChickenOwnership(userWalletId, materialChickenIds[1], false);

    const isAllTokensApprovedForFusion = await isAllTokensApproved(userWalletId, config.CHICKEN_CONTRACT.address, config.FUSION_CONTRACT.address);
    if (!isAllTokensApprovedForFusion) {
      throw new Error('Chickens are not approved for fusion');
    }

    const numberOfSerums = await balanceOf(userWalletId, config.SERUM_TOKEN_ID);
    if (numberOfSerums < serums) {
      throw new Error(`You have insufficient balance of serums (${numberOfSerums}) to fuse (${serums}).`);
    }

    // on fuse
    if (gasLimit) {
      return fusionService;
    }

    // on check
    fusionService.fusedChickenId = await getLastChickenId(transaction);

    log.info({
      func: 'FusionService/checkFusionAssignment',
      fusedChickenId: fusionService.fusedChickenId,
    }, 'Before estimating gas limit');

    fusionService.coupon = generateCoupon(materialChickenIds, serums, fusionService.fusedChickenId, userWalletId);
    // fusionService.gasLimit = config.CUSTOM_GAS_LIMIT;
    fusionService.gasLimit = await estimateGasLimitForFuse(materialChickenIds, serums, fusionService.fusedChickenId, fusionService.coupon, userWalletId);

    log.info({
      func: 'FusionService/checkFusionAssignment',
      fusedChickenId: fusionService.fusedChickenId,
      gasLimit: fusionService.gasLimit,
    }, 'After estimating gas limit');

    return fusionService;
  }

  getLockedTraitValue(trait: ChickenTraitKey) {
    if (!this.lockedTraits?.alpha && !this.lockedTraits?.beta && !this.lockedTraits?.gamma) {
      return null;
    }

    const allLockedTraits = Object.values(this.lockedTraits) as {
      chickenId: number;
      trait: FusionAlphaTrait | FusionBetaTrait | FusionGammaTrait;
    }[];

    const lockedTrait = allLockedTraits.find(t => t.trait === trait || (t.trait === FusionBetaTrait.CombWattleColor && ['combColor', 'wattleColor'].includes(trait)));
    if (!lockedTrait) {
      return null;
    }

    const chicken = this.materialChickens.find((c) => c.id === lockedTrait.chickenId);
    if (!chicken) {
      return null;
    }

    return chicken[trait];
  }

  getRandomTraitValue(trait: ChickenTraitKey) {
    return Math.random() < 0.5 ? this.materialChickens[0][trait] : this.materialChickens[1][trait];
  }

  getBaseBody(): ChickenBaseBody {
    const lockedTraitValue = this.getLockedTraitValue('baseBody');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const baseBodies: ValueWeightPair<ChickenBaseBody>[] = [{
      value: this.materialChickens[0].baseBody,
      weight: 97,
    }, {
      value: this.materialChickens[1].baseBody,
      weight: 97,
    }, {
      value: ChickenBaseBody.Plucked,
      weight: 1,
    }, {
      value: ChickenBaseBody.Runic,
      weight: 1,
    }];

    const { heritage } = this.chickenData;
    if (heritage === ChickenHeritage.Serama) {
      baseBodies.push({
        value: ChickenBaseBody.TranslucentRed,
        weight: 4,
      });
    } else if (heritage === ChickenHeritage.Sultan) {
      baseBodies.push({
        value: ChickenBaseBody.TranslucentPurple,
        weight: 4,
      });
    } else if (heritage === ChickenHeritage.Lakenvelder) {
      baseBodies.push({
        value: ChickenBaseBody.TranslucentGreen,
        weight: 4,
      });
    } else if (heritage === ChickenHeritage.Dorking) {
      baseBodies.push({
        value: ChickenBaseBody.TranslucentYellow,
        weight: 4,
      });
    }

    return getRandomValueFromWeight(baseBodies);
  }

  getStripes(): ChickenStripes {
    const trait = 'stripes';

    const lockedTraitValue = this.getLockedTraitValue(trait);
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    if ([ChickenBaseBody.Robot, ChickenBaseBody.Classic, ChickenBaseBody.Runic].includes(this.chickenData.baseBody)) {
      return null;
    }

    return this.getRandomTraitValue(trait);
  }

  getBeakAccessory(): ChickenBeakAccessory {
    const lockedTraitValue = this.getLockedTraitValue('beakAccessory');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const beakAccessories: ValueWeightPair<ChickenBeakAccessory>[] = [{
      value: this.materialChickens[0].beakAccessory,
      weight: 66,
    }, {
      value: this.materialChickens[1].beakAccessory,
      weight: 66,
    }, {
      value: ChickenBeakAccessory.Toothpick,
      weight: 1,
    }, {
      value: ChickenBeakAccessory.Rose,
      weight: 1,
    }];

    return getRandomValueFromWeight(beakAccessories);
  }

  getEyesType(): ChickenEyesType {
    const lockedTraitValue = this.getLockedTraitValue('eyesType');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const eyesTypes: ValueWeightPair<ChickenEyesType>[] = [{
      value: this.materialChickens[0].eyesType,
      weight: 73,
    }, {
      value: this.materialChickens[1].eyesType,
      weight: 73,
    }, {
      value: ChickenEyesType.Cyclops,
      weight: 1,
    }, {
      value: ChickenEyesType.Buttons,
      weight: 1,
    }, {
      value: ChickenEyesType.Owl,
      weight: 1,
    }];

    return getRandomValueFromWeight(eyesTypes);
  }

  getLegs(): ChickenLegs {
    const lockedTraitValue = this.getLockedTraitValue('legs');

    const legs: ValueWeightPair<ChickenLegs>[] = [{
      value: this.materialChickens[0].legs,
      weight: 149,
    }, {
      value: this.materialChickens[1].legs,
      weight: 149,
    }, {
      value: ChickenLegs.Blades,
      weight: 1,
    }, {
      value: ChickenLegs.Gingerbread,
      weight: 1,
    }, {
      value: ChickenLegs.Hooves,
      weight: 1,
    }];

    // ┌──────────────────┬───────────────────────────────────┐
    // │                  │             gender                │
    // ├──────────────────┼───────────────┬───────────────────┤
    // │  preliminaryLegs │       Hen     │      Rooster      │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │      legsHen     │     legsHen   │    legsRooster    │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │   legsRooster    │    legsHen    │    legsRooster    │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │   legsBlackHen   │ legsBlackHen  │  legsBlackRooster │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │ legsBlackRooster │ legsBlackHen  │  legsBlackRooster │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │      Blades      │     Blades    │      Blades       │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │   Gingerbread    │  Gingerbread  │    Gingerbread    │
    // ├──────────────────┼───────────────┼───────────────────┤
    // │      Hooves      │     Hooves    │      Hooves       │
    // └──────────────────┴───────────────┴───────────────────┘

    const preliminaryLegs = lockedTraitValue || getRandomValueFromWeight(legs);
    if ([ChickenLegs.Blades, ChickenLegs.Gingerbread, ChickenLegs.Hooves].includes(preliminaryLegs)) {
      return preliminaryLegs;
    }

    const { gender } = this.chickenData;
    if ([ChickenLegs.legsHen, ChickenLegs.legsRooster].includes(preliminaryLegs)) {
      if (gender === ChickenGender.Hen) {
        return ChickenLegs.legsHen;
      } else {
        return ChickenLegs.legsRooster;
      }
    }

    // ChickenLegs.legsBlackHen, ChickenLegs.legsBlackRooster
    if (gender === ChickenGender.Hen) {
      return ChickenLegs.legsBlackHen;
    } else {
      return ChickenLegs.legsBlackRooster;
    }
  }

  getWattleColor(): ChickenWattleColor {
    const { combColor } = this.chickenData;
    if (combColor !== ChickenCombColorAdditional.Studs) {
      return combColor as ChickenWattleColor;
    }

    return this.getRandomTraitValue('wattleColor');
  }

  getBeakColor(): ChickenBeakColor {
    const lockedTraitValue = this.getLockedTraitValue('beakColor');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const beakColors: ValueWeightPair<ChickenBeakColor>[] = [{
      value: this.materialChickens[0].beakColor,
      weight: 27,
    }, {
      value: this.materialChickens[1].beakColor,
      weight: 27,
    }];

    const isTalentPreferenceLocked = this.lockedTraits?.gamma?.trait === FusionGammaTrait.TalentPreference;
    const lockedTalentPreference = this.getLockedTraitValue('talentPreference');

    if (
      (!isTalentPreferenceLocked && this.materialChickens.some((chicken) => chicken.talentPreference === ChickenTalentPreference.Technology)) ||
      lockedTalentPreference === ChickenTalentPreference.Technology
    ) {
      beakColors.push({
        value: ChickenBeakColor.Robot,
        weight: 1,
      });
    }

    if (
      (!isTalentPreferenceLocked && this.materialChickens.some((chicken) => chicken.talentPreference === ChickenTalentPreference.Weapon)) ||
      lockedTalentPreference === ChickenTalentPreference.Weapon
    ) {
      beakColors.push({
        value: ChickenBeakColor.Falcon,
        weight: 1,
      });
    }

    if (
      (!isTalentPreferenceLocked && this.materialChickens.some((chicken) => chicken.talentPreference === ChickenTalentPreference.Spirit)) ||
      lockedTalentPreference === ChickenTalentPreference.Spirit
    ) {
      beakColors.push({
        value: ChickenBeakColor.Glitter,
        weight: 1,
      });
    }

    if (
      (!isTalentPreferenceLocked && this.materialChickens.some((chicken) => chicken.talentPreference === ChickenTalentPreference.Magic)) ||
      lockedTalentPreference === ChickenTalentPreference.Magic
    ) {
      beakColors.push({
        value: ChickenBeakColor.Dragon,
        weight: 1,
      });
    }

    return getRandomValueFromWeight(beakColors);
  }

  getTalentPreference(): ChickenTalentPreference {
    const lockedTraitValue = this.getLockedTraitValue('talentPreference');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const { beakColor } = this.chickenData;
    const isNormalBeakColor = [ChickenBeakColor.White, ChickenBeakColor.Gold, ChickenBeakColor.Yellow, ChickenBeakColor.Black, ChickenBeakColor.Orange].includes(beakColor);
    if (isNormalBeakColor) {
      return this.getRandomTraitValue('talentPreference');
    }

    const pairsWithTalentPreference = {
      [ChickenBeakColor.Robot]: ChickenTalentPreference.Technology,
      [ChickenBeakColor.Falcon]: ChickenTalentPreference.Weapon,
      [ChickenBeakColor.Glitter]: ChickenTalentPreference.Spirit,
      [ChickenBeakColor.Dragon]: ChickenTalentPreference.Magic,
    };

    return pairsWithTalentPreference[beakColor as keyof typeof pairsWithTalentPreference];
  }

  getDistancePreference(): RaceDistanceType {
    const lockedTraitValue = this.getLockedTraitValue('distancePreference');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    // ┌──────────────┬──────────────┬─────────┬──────────────┬─────────┬──────────────┬─────────┬──────────────┬─────────┬──────────────┬─────────┬──────────────┬─────────┐
    // │              │ Short        │         │ Intermediate │         │ Medium       │         │ Stretch      │         │ Long         │         │ Extremes     │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Short        │ Short        │ 100.00% │ Short        │ 66.67%  │ Short        │ 50.00%  │ Short        │ 33.33%  │ Short        │ 33.33%  │ Short        │ 66.67%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │              │         │ Intermediate │ 33.33%  │ Intermediate │ 33.33%  │ Intermediate │ 16.67%  │ Medium       │ 16.67%  │ Extremes     │ 33.33%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │              │         │              │         │ Medium       │ 16.67%  │ Medium       │ 16.67%  │ Long         │ 33.33%  │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │              │         │              │         │              │         │ Stretch      │ 33.33%  │ Extremes     │ 16.67%  │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Intermediate │ Short        │ 66.67%  │ Intermediate │ 100.00% │ Medium       │ 50.00%  │ Intermediate │ 33.33%  │ Intermediate │ 33.33%  │ Intermediate │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Intermediate │ 33.33%  │              │         │ Intermediate │ 50.00%  │ Medium       │ 16.67%  │ Medium       │ 16.67%  │ Extremes     │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │              │         │              │         │              │         │ Stretch      │ 33.33%  │ Stretch      │ 16.67%  │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │              │         │              │         │              │         │ Extremes     │ 16.67%  │ Long         │ 33.33%  │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Medium       │ Short        │ 50.00%  │ Medium       │ 50.00%  │ Medium       │ 100.00% │ Medium       │ 50.00%  │ Medium       │ 16.67%  │ Medium       │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Intermediate │ 33.33%  │ Intermediate │ 50.00%  │              │         │ Stretch      │ 50.00%  │ Stretch      │ 33.33%  │ Extremes     │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Medium       │ 16.67%  │              │         │              │         │              │         │ Long         │ 50.00%  │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Stretch      │ Short        │ 33.33%  │ Intermediate │ 33.33%  │ Medium       │ 50.00%  │ Stretch      │ 100.00% │ Stretch      │ 33.33%  │ Stretch      │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Intermediate │ 16.67%  │ Medium       │ 16.67%  │ Stretch      │ 50.00%  │              │         │ Long         │ 66.67%  │ Extremes     │ 50.00%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Medium       │ 16.67%  │ Stretch      │ 33.33%  │              │         │              │         │              │         │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Stretch      │ 33.33%  │ Extremes     │ 16.67%  │              │         │              │         │              │         │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Long         │ Short        │ 33.33%  │ Intermediate │ 33.33%  │ Medium       │ 16.67%  │ Stretch      │ 33.33%  │ Long         │ 100.00% │ Long         │ 66.67%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Medium       │ 16.67%  │ Medium       │ 16.67%  │ Stretch      │ 33.33%  │ Long         │ 66.67%  │              │         │ Extremes     │ 33.33%  │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Long         │ 33.33%  │ Stretch      │ 16.67%  │ Long         │ 50.00%  │              │         │              │         │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Extremes     │ 16.67%  │ Long         │ 33.33%  │              │         │              │         │              │         │              │         │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │ Extremes     │ Short        │ 66.67%  │ Intermediate │ 50.00%  │ Medium       │ 50.00%  │ Stretch      │ 50.00%  │ Long         │ 66.67%  │ Extremes     │ 100.00% │
    // ├──────────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┼──────────────┼─────────┤
    // │              │ Extremes     │ 33.33%  │ Extremes     │ 50.00%  │ Extremes     │ 50.00%  │ Extremes     │ 50.00%  │ Extremes     │ 33.33%  │              │         │
    // └──────────────┴──────────────┴─────────┴──────────────┴─────────┴──────────────┴─────────┴──────────────┴─────────┴──────────────┴─────────┴──────────────┴─────────┘

    const distancePreferences = {
      [RaceDistanceType.Short]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 1,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Short,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Short,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/3,
          },
        ],
      },
      [RaceDistanceType.Intermediate]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
      },
      [RaceDistanceType.Medium]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
      },
      [RaceDistanceType.Stretch]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Stretch,
            weight: 1,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Long,
            weight: 2/3,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Stretch,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
      },
      [RaceDistanceType.Long]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/6,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/6,
          },
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Long,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Stretch,
            weight: 1/3,
          },
          {
            value: RaceDistanceType.Long,
            weight: 2/3,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Long,
            weight: 1,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Long,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/3,
          },
        ],
      },
      [RaceDistanceType.Extremes]: {
        [RaceDistanceType.Short]: [
          {
            value: RaceDistanceType.Short,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Intermediate]: [
          {
            value: RaceDistanceType.Intermediate,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Medium]: [
          {
            value: RaceDistanceType.Medium,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Stretch]: [
          {
            value: RaceDistanceType.Stretch,
            weight: 1/2,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/2,
          },
        ],
        [RaceDistanceType.Long]: [
          {
            value: RaceDistanceType.Long,
            weight: 2/3,
          },
          {
            value: RaceDistanceType.Extremes,
            weight: 1/3,
          },
        ],
        [RaceDistanceType.Extremes]: [
          {
            value: RaceDistanceType.Extremes,
            weight: 1,
          },
        ],
      },
    };

    const distancePreferenceChances = distancePreferences[this.materialChickens[0].distancePreference][this.materialChickens[1].distancePreference];
    return getRandomValueFromWeight(distancePreferenceChances);
  }

  getStock(): ChickenStock {
    // ┌──────────────────────────────┬────────┐
    // │ generation                   │ stock  │
    // ├──────────────────────────────┼────────┤
    // │ 1st                          │ Spicy  │
    // ├──────────────────────────────┼────────┤
    // │ 2nd, 3rd                     │ Robust │
    // ├──────────────────────────────┼────────┤
    // │ 4th, 5th, 6th                │ Fresh  │
    // ├──────────────────────────────┼────────┤
    // │ 7th, 8th, 9th, 10th,         │ Crisp  │
    // ├──────────────────────────────┼────────┤
    // │ 11th, 12th, 13th, 14th, 15th │ Tender │
    // ├──────────────────────────────┼────────┤
    // │ 16th+                        │ Bland  │
    // └──────────────────────────────┴────────┘

    const { generation } = this.chickenData;

    if (generation === 1) {
      return ChickenStock.Spicy;
    }

    if (generation >= 2 && generation <= 3) {
      return ChickenStock.Robust;
    }

    if (generation >= 4 && generation <= 6) {
      return ChickenStock.Fresh;
    }

    if (generation >= 7 && generation <= 10) {
      return ChickenStock.Crisp;
    }

    if (generation >= 11 && generation <= 15) {
      return ChickenStock.Tender;
    }

    return ChickenStock.Bland;
  }

  getPerfection(): number {
    const lockedTraitValue = this.getLockedTraitValue('perfection');
    if (lockedTraitValue) {
      return lockedTraitValue;
    }

    const min = Math.min(this.materialChickens[0].perfection, this.materialChickens[1].perfection);
    const max = Math.max(this.materialChickens[0].perfection, this.materialChickens[1].perfection);
    const perfection = Math.round(Math.random() * (max - min) + min);

    return perfection;
  }

  getConsistency(): number {
    const MAX_CONSISTENCY = 16;

    let consistency = this.getLockedTraitValue('consistency');
    if (!consistency) {
      const min = 4;
      const max = 10;
      consistency = Number((Math.random() * (max - min) + min).toFixed(2));
    }

    for (const materialChicken of this.materialChickens) {
      if (materialChicken.heritage === ChickenHeritage.Lakenvelder) {
        consistency += 1;
      }
    }

    return Math.min(consistency, MAX_CONSISTENCY);
  }

  getFamilyPath() {
    const materialChickenPath1 = this.materialChickens[0].familyPath;
    const materialChickenPath2 = this.materialChickens[1].familyPath;
    const materialChickenIds1 = materialChickenPath1.split('.').filter(id => id);
    const materialChickenIds2 = materialChickenPath2.split('.').filter(id => id);
    const difference = _.difference(materialChickenIds2, materialChickenIds1).join('.');

    return `${materialChickenPath1}${difference}.${this.fusedChickenId}.`;
  }

  getSumOfStrengths() {
    return this.chickenData.terrainPreferenceStrength + this.chickenData.distancePreferenceStrength + this.chickenData.talentPreferenceStrength;
  }

  getName() {
    return `Fused Chicken ${this.fusedChickenId - config.FUSION_AUTO_INCREMENT_START + 1}`;
  }

  // https://docs.google.com/document/d/1bwXE2zAgPNbKseOLVurGgKZ0JCyl-kdGcIQSIBPT0wc/edit#heading=h.fvpb7ev9rz7n
  async createFusedChickenData() {
    try {
      log.info({
        func: 'createFusedChickenData',
        userWalletId: this.userWalletId,
        materialChickenId1: this.materialChickens[0].id,
        materialChickenId2: this.materialChickens[1].id,
        fusedChickenId: this.fusedChickenId,
        serums: this.serums,
        lockedTraits: this.lockedTraits,
      }, 'createFusedChickenData Start');

      // Random Traits
      const randomTraits: ChickenTraitKey[] = [
        'heritage',
        'talent',
        'gender',
        'animal',
        'background',
        'combColor',
        'flavorPreference',
        'terrainPreference',
      ];

      for (const trait of randomTraits) {
        const lockedTraitValue = this.getLockedTraitValue(trait);
        if (lockedTraitValue) {
          (this.chickenData as any)[trait] = lockedTraitValue;
        } else if (this.chickenData.talent === ChickenTalent.BlueEgg && trait === 'gender') {
          // Only hen yields eggs
          this.chickenData.gender = ChickenGender.Hen;
        } else {
          (this.chickenData as any)[trait] = this.getRandomTraitValue(trait);
        }
      }

      // Key Traits
      // baseBody
      this.chickenData.baseBody = this.getBaseBody();

      // stripes
      this.chickenData.stripes = this.getStripes();

      // beakAccessory
      this.chickenData.beakAccessory = this.getBeakAccessory();

      // eyesType
      this.chickenData.eyesType = this.getEyesType();

      // legs
      this.chickenData.legs = this.getLegs();

      // wattleColor
      this.chickenData.wattleColor = this.getWattleColor();

      // beakColor
      this.chickenData.beakColor = this.getBeakColor();

      // talentPreference
      this.chickenData.talentPreference = this.getTalentPreference();

      // distancePreference
      this.chickenData.distancePreference = this.getDistancePreference();

      // Race Traits
      // Stats
      // ┌───────────────────────┬───────┐
      // │ Trait                 │ Value │
      // ├───────────────────────┼───────┤
      // │ races                 │ 0     │
      // ├───────────────────────┼───────┤
      // │ 1sts                  │ 0     │
      // ├───────────────────────┼───────┤
      // │ 2nds                  │ 0     │
      // ├───────────────────────┼───────┤
      // │ 3rds                  │ 0     │
      // ├───────────────────────┼───────┤
      // │ earnings              │ 0     │
      // ├───────────────────────┼───────┤
      // │ situation             │ Barn  │
      // ├───────────────────────┼───────┤
      // │ chickRaces            │ 0     │
      // ├───────────────────────┼───────┤
      // │ placed                │ 0     │
      // ├───────────────────────┼───────┤
      // │ placedPercentage      │ 0     │
      // ├───────────────────────┼───────┤
      // │ firstPlacedPercentage │ 0     │
      // └───────────────────────┴───────┘

      // poPoints
      this.chickenData.poPoints = config.popOncePromoted;

      // Identification
      // tokenId
      this.chickenData.id = this.fusedChickenId;

      // chknId
      this.chickenData.chknId = `chkn${this.fusedChickenId}`;

      // name
      this.chickenData.name = this.getName();

      // Generation Traits
      // generation
      this.chickenData.generation = Math.max(this.materialChickens[0].generation, this.materialChickens[1].generation) + 1;

      // stock
      this.chickenData.stock = this.getStock();

      // fusion
      this.chickenData.status = ChickenStatus.FusionResult;

      // material chicken ids
      this.chickenData.materialChickenId1 = this.materialChickens[0].id;
      this.chickenData.materialChickenId2 = this.materialChickens[1].id;

      // Re-Rolls
      // perfection
      this.chickenData.perfection = this.getPerfection();

      // consistency
      this.chickenData.consistency = this.getConsistency();

      // Strengths
      const strengthSumMax = 6.0;
      const strengths: ChickenTraitKey[] = [
        'terrainPreferenceStrength',
        'distancePreferenceStrength',
        'talentPreferenceStrength',
      ];
      for (const strength of strengths) {
        (this.chickenData as any)[strength] = this.getRandomTraitValue(strength);
      }

      // The sum of terrainPreferenceStrength,distancePreferenceStrength and talentPreferenceStrength on a chicken can never exceed 6.0.
      // If when increasing one of the chicken’s, it would exceed this total 6.0, just increase it as must as possible.
      const strengthSumMaxOffset = this.getSumOfStrengths() - strengthSumMax;
      if (strengthSumMaxOffset > 0) {
        const strengthMax = Math.max(this.chickenData.terrainPreferenceStrength, this.chickenData.distancePreferenceStrength, this.chickenData.talentPreferenceStrength);
        const strengthKey = strengths.find((strength) => this.chickenData[strength] === strengthMax);
        (this.chickenData as any)[strengthKey] -= strengthSumMaxOffset;
      }

      if (this.getSumOfStrengths() <= strengthSumMax - 0.2 && this.chickenData.beakColor === ChickenBeakColor.White) {
        const index = Math.floor(Math.random() * strengths.length);
        const strength = strengths[index];

        (this.chickenData as any)[strength] += 0.2;
      }

      if (this.getSumOfStrengths() <= strengthSumMax - 0.2 && [ChickenBeakColor.Dragon, ChickenBeakColor.Robot, ChickenBeakColor.Glitter, ChickenBeakColor.Falcon].includes(this.chickenData.beakColor)) {
        this.chickenData.talentPreferenceStrength += 0.2;
      }

      const numberOfDorkingMaterials = this.materialChickens.filter((chicken) => chicken.heritage === ChickenHeritage.Dorking).length;
      for (let i = 0; i < numberOfDorkingMaterials; i += 1) {
        if (this.getSumOfStrengths() <= strengthSumMax - 0.1) {
          this.chickenData.terrainPreferenceStrength += 0.1;
        }
      }

      const numberOfSultanMaterials = this.materialChickens.filter((chicken) => chicken.heritage === ChickenHeritage.Sultan).length;
      for (let i = 0; i < numberOfSultanMaterials; i += 1) {
        if (this.getSumOfStrengths() <= strengthSumMax - 0.1) {
          this.chickenData.distancePreferenceStrength += 0.1;
        }
      }

      // Recessive Traits
      const recessiveTraits: ChickenTraitKey[] = [
        'recessiveWattleColor',
        'recessiveBeakAccessory',
        'recessiveDistancePreference',
        'recessiveFlavorPreference',
        'recessiveConsistency',
        'recessiveTalentPreference',
        'recessiveEyesType',
        'recessiveTerrainPreference',
        'recessiveStripes',
        'recessiveBackground',
        'recessiveHeritage',
        'recessiveBeakColor',
        'recessiveCombColor',
        'recessiveBaseBody',
        'recessiveTalent',
        'recessiveLegs',
      ];
      for (const recessiveTrait of recessiveTraits) {
        const dominantTrait = _.camelCase(recessiveTrait.replace('recessive', '')) as ChickenTraitKey;
        const traitValues = [
          this.materialChickens[0][recessiveTrait],
          this.materialChickens[1][recessiveTrait],
          this.chickenData[dominantTrait],
        ];
        const index = Math.floor(Math.random() * traitValues.length);
        const traitValue = traitValues[index];

        (this.chickenData as any)[recessiveTrait] = traitValue;
      }

      this.chickenData.peckingOrder = getPeckingOrder(this.chickenData);
      this.chickenData.minimumPeckingOrder = this.chickenData.peckingOrder;

      this.chickenData.familyPath = this.getFamilyPath();

      log.info({
        func: 'createFusedChickenData',
        userWalletId: this.userWalletId,
        materialChickenId1: this.materialChickens[0].id,
        materialChickenId2: this.materialChickens[1].id,
        fusedChickenId: this.fusedChickenId,
        serums: this.serums,
        lockedTraits: this.lockedTraits,
        chickenData: this.chickenData,
      }, 'createFusedChickenData Success');

      return this.chickenData;
    } catch (err) {
      log.error({
        func: 'createFusedChickenData',
        userWalletId: this.userWalletId,
        materialChickenId1: this.materialChickens[0].id,
        materialChickenId2: this.materialChickens[1].id,
        fusedChickenId: this.fusedChickenId,
        serums: this.serums,
        lockedTraits: this.lockedTraits,
        err,
      }, 'createFusedChickenData Error');

      throw err;
    }
  }

  static async createFusionAssignment(req: express.Request, t?: Sequelize.Transaction) {
    const { id: userWalletId } = req.user;
    const {
      materialChickenIds,
      serums,
      lockedTraits,
    } = req.body;

    const fusionService = await FusionService.checkFusionAssignment(req, t);

    const chickenData = await fusionService.createFusedChickenData();

    return FusionAssignment.create({
      userWalletId,
      materialChickenId1: materialChickenIds[0],
      materialChickenId2: materialChickenIds[1],
      fusedChickenId: fusionService.fusedChickenId,
      serums,
      chickenData,
      txHashes: [],
      data: {
        gasLimit: fusionService.gasLimit,
        coupon: fusionService.coupon,
        lockedTraits,
      },
      status: AssignmentStatus.Draft,
    }, {
      transaction: t,
    });
  }

  static async submitFusionAssignment(req: express.Request, t?: Sequelize.Transaction) {
    const { id: userWalletId } = req.user;
    const {
      materialChickenIds,
      fusedChickenId,
      serums,
      lockedTraits,
      transactionHash,
      gasLimit,
      coupon,
    } = req.body;

    const fusionAssignment = await FusionAssignment.findOne({
      where: {
        userWalletId,
        fusedChickenId,
        status: AssignmentStatus.Draft,
      },
      order: [['id', 'DESC']],
      transaction: t,
    });

    if (!fusionAssignment) {
      throw new Error('Fusion assignment not found, please try again');
    }

    const transaction = await getTransactionByHash(transactionHash);
    const nonce = transaction ? Number(transaction.nonce) : undefined;
    // start generating the fused chicken image when the metamask transaction starts
    const chickenImage = await generateChickenImage(fusionAssignment.chickenData, null, config.CHICKEN_DEFAULT_IMAGE_SIZE);

    return fusionAssignment.update({
      userWalletId,
      materialChickenId1: materialChickenIds[0],
      materialChickenId2: materialChickenIds[1],
      fusedChickenId,
      serums,
      chickenData: {
        ...fusionAssignment.toJSON().chickenData,
        image: chickenImage,
      },
      transactionHash,
      txHashes: [transactionHash],
      nonce,
      data: {
        gasLimit,
        coupon,
        lockedTraits,
      },
      syncedAt: null,
      status: AssignmentStatus.Pending,
    }, { transaction: t });
  }

  // fusionJobs functions

  async updateFusionAssignment({
    status,
    paidStatus,
    transactionHash,
    txHashes,
    errorMsg,
    transaction, // sequelize transaction
  }: {
    status: AssignmentStatus,
    paidStatus: TransactionPaidStatus,
    transactionHash?: string,
    txHashes?: string[],
    errorMsg?: string,
    transaction: Sequelize.Transaction, // sequelize transaction
  }) {
    return this.fusionAssignment.update({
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
  }

  async afterFuse(paidStatus: TransactionPaidStatus, transaction: Sequelize.Transaction) {
    const {
      transactionHash,
      chickenData,
    } = this.fusionAssignment;

    await redisLock(
      `${config.lock.fusion}/${this.userWalletId}`,
      30 * 1000, async () => {
        // from fusion sync failure (found on QA)
        // user closed metamask or lost connection immediately after clicking the fuse button so our backend didn't have a chance to get fusionAssigment submitted to Pending
        if (!chickenData.image) {
          chickenData.image = await generateChickenImage(chickenData, null, config.CHICKEN_DEFAULT_IMAGE_SIZE);
        }

        const fusedChicken = await Chicken.create(chickenData, { transaction });
        if (this.fusedChickenId !== fusedChicken.id) {
          throw new Error('Fused chicken id mismatch');
        }

        await ChickenClothing.destroy({
          where: {
            chickenId: [this.materialChickens[0].id, this.materialChickens[1].id],
          },
          transaction,
        });

        await deleteChickenClothingImage(this.materialChickens[0], transaction);
        await deleteChickenClothingImage(this.materialChickens[1], transaction);

        for (const materialChicken of this.materialChickens) {
          await materialChicken.update({
            status: ChickenStatus.WasFused,
          }, { transaction });

          await markMarketItemToCancel(config.CHICKEN_CONTRACT.address, materialChicken.id, transaction);
        }

        await Transaction.create({
          fromAddress: this.userWalletId,
          toAddress: config.FUSION_CONTRACT.address,
          type: TransactionType.Out,
          transactionHash,
          status: paidStatus,
          associatedObjectType: 'chicken',
          associatedObjectId: `${this.fusedChickenId}`,
          amount: this.serums,
          tokenId: this.fusedChickenId,
          category: TransactionCategory.Fuse,
        }, {
          transaction,
        });

        await this.updateFusionAssignment({
          status: AssignmentStatus.Success,
          paidStatus,
          transaction,
        });

        await ChickenIdPool.update({
          status: ChickenIdPoolStatus.Used,
        }, {
          where: {
            id: this.fusedChickenId,
          },
          transaction,
        });
      });
  }

  async fuseWorker() {
    const { transactionHash } = this.fusionAssignment;

    log.info({
      func: 'fuseWorker',
      userWalletId: this.userWalletId,
      materialChickenId1: this.materialChickens[0].id,
      materialChickenId2: this.materialChickens[1].id,
      serums: this.serums,
      fusedChickenId: this.fusedChickenId,
      transactionHash,
    });

    if (!this.fusionAssignment.nonce && transactionHash) {
      await sleep(1000);

      const transaction = await getTransactionByHash(transactionHash);
      const nonce = transaction ? Number(transaction.nonce) : undefined;
      nonce && await this.fusionAssignment.update({
        nonce,
      });
    }

    const paidStatus = await checkFusionTransaction(this.fusionAssignment);
    await FusionAssignment.sequelize.transaction(async (t) => this.afterFuse(paidStatus, t));
  }

  static async createFromFusionAssignment(fusionAssignment: FusionAssignment) {
    const {
      userWalletId,
      materialChickenId1,
      materialChickenId2,
      serums,
      fusedChickenId,
      data,
    } = fusionAssignment;

    const materialChicken1 = await Chicken.unscoped().findByPk(materialChickenId1);
    if (!materialChicken1) {
      throw new Error(`Material chicken not found with tokenId - ${materialChickenId1}`);
    }
    const materialChicken2 = await Chicken.unscoped().findByPk(materialChickenId2);
    if (!materialChicken2) {
      throw new Error(`Material chicken not found with tokenId - ${materialChickenId2}`);
    }

    const { lockedTraits, gasLimit, coupon } = data;

    const fusionService = new FusionService(userWalletId, [materialChicken1, materialChicken2], serums, lockedTraits, fusedChickenId, gasLimit, coupon, fusionAssignment);
    return fusionService;
  }

  static async handleFusionAssignment(job: Job) {
    let fusionService: FusionService = null;
    try {
      await job.progress(0);

      const isDeployingSetting = await isDeploying();
      if (isDeployingSetting) {
        await job.progress(100);
        await job.log('Deployment is in progress, postpone fusion assignments');

        log.info({
          func: 'handleFusionAssignment',
        }, 'Deployment is in progress, postpone fusion assignments');

        return;
      }

      const { fusionAssignmentId } = job.data;
      const fusionAssignment = fusionAssignmentId && await FusionAssignment.findByPk(fusionAssignmentId);
      if (!fusionAssignment) {
        throw new Error(`FusionAssignment not found for ${fusionAssignmentId}`);
      }

      const {
        userWalletId,
        materialChickenId1,
        materialChickenId2,
        serums,
        fusedChickenId,
        status,
        data,
      } = fusionAssignment;

      log.info({
        func: 'handleFusionAssignment',
        userWalletId,
        materialChickenId1,
        materialChickenId2,
        serums,
        fusedChickenId,
        status,
        data,
      }, `Start handleFusionAssignment With ${fusionAssignmentId}`);

      const materialChicken1 = await Chicken.findByPk(materialChickenId1);
      if (!materialChicken1) {
        throw new Error(`Material chicken not found with tokenId - ${materialChickenId1}`);
      }
      const materialChicken2 = await Chicken.findByPk(materialChickenId2);
      if (!materialChicken2) {
        throw new Error(`Material chicken not found with tokenId - ${materialChickenId2}`);
      }

      fusionService = await this.createFromFusionAssignment(fusionAssignment);

      if (status !== AssignmentStatus.Pending) {
        log.warn({
          func: 'handleFusionAssignment',
          userWalletId,
          materialChickenId1,
          materialChickenId2,
          serums,
          fusedChickenId,
          status,
          data,
        }, `Already Done handleFusionAssignment With ${fusionAssignmentId}`);

        return;
      }

      await fusionService.fuseWorker();

      await job.progress(100);

      log.info({
        func: 'handleFusionAssignment',
        userWalletId,
        materialChickenId1,
        materialChickenId2,
        serums,
        fusedChickenId,
        status,
        data,
      }, `Finish handleFusionAssignment With ${fusionAssignmentId}`);
    } catch (err: any) {
      log.error({
        func: 'handleFusionAssignment',
        fusionAssignmentId: job?.data?.fusionAssignmentId,
        err,
      }, 'handleFusionAssignment Error');

      if (fusionService) {
        await redisLock(
          `${config.lock.fusion}/${fusionService.userWalletId}`,
          30 * 1000, async () => {
            await FusionAssignment.sequelize.transaction(async (t) => {
              await fusionService.updateFusionAssignment({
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

      await job.log(`handleFusionAssignment Error ${err}`);
    }
  }

  static subscribeFusionPendingTransactions = async () => {
    // Monitor all pending transactions and record new transaction hash when it's replaced due to speed up or replace on metamask
    const fusionContract = await getFusionContract();

    subscribeAlchemy({
      method: AlchemySubscription.PENDING_TRANSACTIONS,
      toAddress: fusionContract.options.address,
    }, async (transaction: any) => {
      try {
        const {
          from, hash: transactionHash,
        } = transaction;
        const nonce = Number(transaction.nonce);

        log.info({
          func: 'subscribeFusionPendingTransactions',
          transactionHash,
          transaction,
          nonce,
        });

        const fusionAssignment = await FusionAssignment.findOne({
          where: {
            userWalletId: from,
            nonce,
          },
        });
        if (!fusionAssignment) {
          return;
        }

        const txHashes = fusionAssignment.toJSON().txHashes || [];
        // Web3.utils.toChecksumAddress works only for wallet addresses, not working for transaction hashes
        const isNewHash = !txHashes.find((txHash: string) => txHash.toLowerCase() === transactionHash.toLowerCase());
        if (isNewHash) {
          await fusionAssignment.update({
            transactionHash,
            txHashes: [
              ...txHashes,
              transactionHash,
            ],
          });

          log.info({
            func: 'subscribeFusionPendingTransactions',
            transactionHash,
          }, 'Update transaction hash');
        }
      } catch (err) {
        log.error({
          func: 'subscribeFusionPendingTransactions',
          transaction,
          err,
        });
      }
    });
  };
}
