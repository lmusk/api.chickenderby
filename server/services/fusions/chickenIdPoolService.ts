import Sequelize from 'sequelize';
import * as moment from 'moment-timezone';
const { Op } = Sequelize;

import config from '../../config';
import { ChickenIdPool } from '../../sequelize/models/ChickenIdPool';
import { ChickenIdPoolStatus } from '../../types/chickenIdPools/chickenIdPoolStatus';

export const getLastChickenId = async (transaction?: Sequelize.Transaction) => {
  // cancel expired ids, typical usage is to reject metamask signature
  await ChickenIdPool.update({
    status: ChickenIdPoolStatus.Canceled,
  }, {
    where: {
      status: ChickenIdPoolStatus.Pending,
      expiresAt: {
        [Op.lt]: moment.utc().toDate(),
      },
    },
    transaction,
  });

  const canceledChickenIdPool = await ChickenIdPool.findOne({
    where: {
      status: ChickenIdPoolStatus.Canceled,
    },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (canceledChickenIdPool) {
    await canceledChickenIdPool.update({
      status: ChickenIdPoolStatus.Pending,
      expiresAt: moment.utc().add(config.CHICKEN_ID_POOL_EXPIRATION_HOURS, 'hours').toDate(),
    }, {
      transaction,
    });

    return canceledChickenIdPool.id;
  }

  const chickenIdPool = await ChickenIdPool.create({
    status: ChickenIdPoolStatus.Pending,
    expiresAt: moment.utc().add(config.CHICKEN_ID_POOL_EXPIRATION_HOURS, 'hours').toDate(),
  }, {
    transaction,
  });

  return chickenIdPool.id;
};
