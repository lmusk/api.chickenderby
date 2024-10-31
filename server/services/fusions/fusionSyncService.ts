import { Job } from 'bull';
import Sequelize from 'sequelize';
import * as moment from 'moment-timezone';

const { Op } = Sequelize;

// Config
import config from '../../config';

// Models
import { Chicken } from '../../sequelize/models/Chicken';
import { Transaction } from '../../sequelize/models/Transaction';
import { FusionAssignment } from '../../sequelize/models/FusionAssignment';

// Services
import { isFusionSyncEnabled, isDeploying } from '../settingService';
import { getOwnerOfChicken } from '../contracts/chickenContractService';
import { FusionService } from './fusionService';

// Utils
import { log } from '../../utils';

// Types
import { AssignmentStatus } from '../../types/assignments/assignmentStatus';
import { TransactionPaidStatus } from '../../types/transactions/transactionPaidStatus';
import { TransactionCategory } from '../../types/transactions/transactionCategory';
import { ChickenStatus } from '../../types/chickens/chickenStatus';

const _getDescendentChicken = async (fusedChickenId: number) => {
  return Chicken.findOne({
    where: {
      [Op.or]: [{
        materialChickenId1: fusedChickenId,
      }, {
        materialChickenId2: fusedChickenId,
      }],
    },
  });
};

const _getOtherCompletedFusionAssignment = async (currentFusionAssignment: FusionAssignment) => {
  const { id: fusionAssignmentId, fusedChickenId, materialChickenId1, materialChickenId2 } = currentFusionAssignment;
  const materialChickenIds = [materialChickenId1, materialChickenId2];

  return FusionAssignment.findOne({
    where: {
      [Op.or]: [{
        fusedChickenId,
      }, {
        materialChickenId1: materialChickenIds,
      }, {
        materialChickenId2: materialChickenIds,
      }],
      id: {
        [Op.ne]: fusionAssignmentId,
      },
      status: AssignmentStatus.Success,
    },
  });
};

const syncFusionSuccess = async (fusionAssignment: FusionAssignment) => {
  const { fusedChickenId } = fusionAssignment;
  const fusedChicken = await Chicken.findByPk(fusedChickenId);

  const syncedAt = moment.utc().toDate();

  // If the chicken is fused as a material chicken, it means the preivous fusion result was successful
  const descendentChicken = await _getDescendentChicken(fusedChickenId);
  if (descendentChicken) {
    await fusionAssignment.update({
      syncedAt,
    });
    return;
  }

  const ownerAddress = await getOwnerOfChicken(fusedChickenId);
  if (ownerAddress) {
    await fusionAssignment.update({
      syncedAt,
    });
    return;
  }

  await FusionAssignment.sequelize.transaction(async (t) => {
    // Material chickens
    await Chicken.update({
      status: ChickenStatus.Active,
    }, {
      where: {
        id: [fusedChicken.materialChickenId1, fusedChicken.materialChickenId2],
      },
      transaction: t,
    });

    await Transaction.update({
      status: TransactionPaidStatus.Error,
    }, {
      where: {
        associatedObjectType: 'chicken',
        associatedObjectId: fusedChickenId,
        status: TransactionPaidStatus.Paid,
        category: TransactionCategory.Fuse,
      },
      transaction: t,
    });

    await FusionAssignment.update({
      status: AssignmentStatus.Error,
      paidStatus: TransactionPaidStatus.Error,
      error: {
        message: 'Fusion failure on sync',
      },
      syncedAt,
    }, {
      where: {
        fusedChickenId,
        status: AssignmentStatus.Success,
      },
    });

    await Chicken.destroy({
      where: {
        id: fusedChickenId,
      },
      transaction: t,
    });
  });
};

const syncFusionFailure = async (fusionAssignment: FusionAssignment) => {
  const { fusedChickenId } = fusionAssignment;
  const syncedAt = moment.utc().toDate();

  const ownerAddress = await getOwnerOfChicken(fusedChickenId);
  if (!ownerAddress) {
    await fusionAssignment.update({
      syncedAt,
    });
    return;
  }

  const otherCompletedAssignment = await _getOtherCompletedFusionAssignment(fusionAssignment);
  if (otherCompletedAssignment) {
    await fusionAssignment.update({
      syncedAt,
    });
    return;
  }

  const fusionService = await FusionService.createFromFusionAssignment(fusionAssignment);
  await FusionAssignment.sequelize.transaction(async (t) => {
    await fusionService.afterFuse(TransactionPaidStatus.Paid, t);
    await fusionAssignment.update({
      syncedAt,
    }, { transaction: t });
  });
};

export const syncFusions = async (job: Job) => {
  try {
    await job.progress(0);

    const isFusionSync = await isFusionSyncEnabled();
    if (!isFusionSync) {
      await job.progress(100);
      await job.log('Fusion sync disabled, postpone syncFusions');

      log.info({
        func: 'syncFusions',
      }, 'Fusion sync disabled, postpone syncFusions');

      return;
    }

    const isDeployingSetting = await isDeploying();
    if (isDeployingSetting) {
      await job.progress(100);
      await job.log('Deployment is in progress, postpone syncFusions');

      log.info({
        func: 'syncFusions',
      }, 'Deployment is in progress, postpone syncFusions');

      return;
    }

    const fusionAssignments = await FusionAssignment.findAll({
      where: {
        syncedAt: null,
        updatedAt: {
          // needs some delay because the contract status changes sometime (usually a few seconds) after getting the receipt
          [Op.lte]: moment.utc().subtract(config.FUSION_SYNC_DURATION_MINUTES, 'minutes').toDate(),
        },
        status: {
          [Op.not]: AssignmentStatus.Pending,
        },
      },
      order: [['id', 'ASC']],
      limit: config.FUSION_SYNC_LIMIT,
    });

    for (let i = 0; i < fusionAssignments.length; i += 1) {
      const fusionAssignment = fusionAssignments[i];
      const { status } = fusionAssignment;

      if (status === AssignmentStatus.Success) {
        await syncFusionSuccess(fusionAssignment);
      } else {
        await syncFusionFailure(fusionAssignment);
      }

      await job.progress(((i + 1) / fusionAssignments.length * 100).toFixed(2));
    }
  } catch (err) {
    log.error({
      func: 'syncFusions',
      err,
    }, 'syncFusions Error');

    await job.log(`syncFusions Error ${err}`);
  }
};
