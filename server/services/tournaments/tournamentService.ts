import * as moment from 'moment-timezone';
import Sequelize from 'sequelize';
import { Job } from 'bull';

import { log } from '../../utils';
import * as chickenService from '../chickenService';

import { Race } from '../../sequelize/models/Race';
import { UserWallet } from '../../sequelize/models/UserWallet';
import { Terrain } from '../../sequelize/models/Terrain';
import { Lane } from '../../sequelize/models/Lane';
import { Chicken } from '../../sequelize/models/Chicken';
import { Tournament } from '../../sequelize/models/Tournament';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { TournamentBadge } from '../../sequelize/models/TournamentBadge';
import { ChickenTournamentBadge } from '../../sequelize/models/ChickenTournamentBadge';

const { Op } = Sequelize;

import { TournamentStatus } from '../../types/tournaments/tournamentStatus';
import { ChickenPeckingOrder } from '../../types/chickens/chickenPeckingOrder';

const ordinals = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

const trackPosition = async (tournament: Tournament, race: Race, t: Sequelize.Transaction) => {
  try {
    const tournamentRankingGroup = await TournamentRanking.findAll({
      attributes: ['group'],
      where: {
        tournamentId: tournament.id,
      },
      group: ['group'],
      transaction: t,
    });

    for (const { group } of tournamentRankingGroup) {
      const tournamentRankingRecords = await TournamentRanking.findAll({
        where: {
          tournamentId: tournament.id,
          group,
        },
        order: [
          ['points', 'desc'],
          ['first', 'desc'],
          ['second', 'desc'],
          ['third', 'desc'],
          ['fourth', 'desc'],
          ['fifth', 'desc'],
          ['sixth', 'desc'],
          ['seventh', 'desc'],
          ['eighth', 'desc'],
          ['ninth', 'desc'],
          ['tenth', 'desc'],
          ['eleventh', 'desc'],
          ['twelfth', 'desc'],
        ],
        transaction: t,
      });

      for (let i = 0; i < tournamentRankingRecords.length; i += 1) {
        const record = tournamentRankingRecords[i];

        await record.update({
          position: i + 1,
        }, { transaction: t });
      }
    }
  } catch (err) {
    log.error({
      func: 'orderPositions',
      raceId: race.id,
      tournamentId: tournament.id,
      err,
    }, 'Error Change order of position for tournament');

    throw err;
  }
};

const trackTournamentRankings = async (tournament: Tournament, race: Race, chickens: Chicken[], position: number, t: Sequelize.Transaction) => {
  const chicken = chickens[position - 1];
  const chickenId = chicken.id;
  const { terrain: terrainRecord, lanes } = race;
  const laneRecord = lanes.find((item) => item.chickenId === chickenId);
  const endedDate = moment.utc(race.endsAt).format('YYYY-MM-DD');
  const { userWalletId } = laneRecord;

  try {
    let points = 0;

    const tournamentRankingCriteria: Sequelize.WhereOptions = {
      chickenId,
      tournamentId: tournament.id,
      userWalletId,
    };

    let groupName = null;

    if (tournament.groups?.length) {
      groupName = '';

      for (let i = 0; i < tournament.groups.length; i += 1) {
        const group = tournament.groups[i];
        if (i > 0) {
          groupName += '-';
        }

        if (group === 'peckingOrder') {
          groupName += race.peckingOrder;
        }

        if (group === 'heritage') {
          groupName += chicken.heritage;
        }

        if (group === 'perfection') {
          groupName += chicken.perfection;
        }
      }

      if (groupName) {
        tournamentRankingCriteria.group = groupName;
      }
    }

    if (tournament.rules.points?.positions?.length) {
      points = tournament.rules.points.positions[position - 1] || 0;
    }

    let isDoublePoints = false;
    if (tournament.rules.points?.double?.by === 'day' && tournament.rules.points?.double?.data?.length) {
      const doubleItem = tournament.rules.points.double.data.find((item: any) => item.date === endedDate);
      if (doubleItem?.type === 'terrain' && doubleItem.value === terrainRecord.name) {
        points *= 2;
        isDoublePoints = true;
      } else if (doubleItem?.type === 'distance' && doubleItem.value === race.distance) {
        points *= 2;
        isDoublePoints = true;
      } else if (doubleItem?.type === 'feeUSD' && race.feeUSD >= doubleItem.value) {
        points *= 2;
        isDoublePoints = true;
      } else if (doubleItem?.type === 'multiple') {
        for (const multipleItem of doubleItem.value) {
          if (multipleItem?.type === 'terrain' && multipleItem.value === terrainRecord.name) {
            points *= 2;
            isDoublePoints = true;
            break;
          } else if (multipleItem?.type === 'distance' && multipleItem.value === race.distance) {
            points *= 2;
            isDoublePoints = true;
            break;
          } else if (multipleItem?.type === 'feeUSD' && race.feeUSD >= multipleItem.value) {
            points *= 2;
            isDoublePoints = true;
            break;
          }
        }
      }
    }

    if (tournament.rules?.points?.tenfold?.type === 'prizePoolUSD' && race.prizePoolUSD >= tournament.rules?.points?.tenfold?.value) {
      points *= 10;
    } else if (tournament.rules?.points?.fivefold?.type === 'prizePoolUSD' && race.prizePoolUSD >= tournament.rules?.points?.fivefold?.value) {
      points *= 5;
    } else if (tournament.rules?.points?.triple?.type === 'prizePoolUSD' && race.prizePoolUSD >= tournament.rules?.points?.triple?.value) {
      points *= 3;
    }

    if (tournament.rules.points?.beats?.includes('heritage')) {
      const heritageBeatChickens = chickens.slice(position, chickens.length).filter((c) => c.heritage === chicken.heritage);

      points += heritageBeatChickens.length;
    }

    if (tournament.rules.points?.beats?.includes('perfection')) {
      const perfectionBeatChickens = chickens.slice(position, chickens.length).filter((c) => c.perfection === chicken.perfection);

      points += perfectionBeatChickens.length;
    }

    const tournamentRankingRecord = await TournamentRanking.findOne({
      where: tournamentRankingCriteria,
      transaction: t,
    });

    log.info({
      func: 'trackTournamentRankings',
      raceId: race.id,
      tournamentId: tournament.id,
      chickenId,
      userWalletId,
      points,
      isDoublePoints,
      racePosition: position,
      groupName,
      prevPoints: tournamentRankingRecord?.points || 0,
      prevSecondPoints: tournamentRankingRecord?.secondPoints || 0,
      prevRaces: tournamentRankingRecord?.races || 0,
      prevRanking: tournamentRankingRecord?.position,
    }, 'Tracking tournament status');

    if (tournamentRankingRecord) {
      // tournamentRecord.maxRaces === null => there's no limit for races
      if (tournament.maxRaces === null || tournamentRankingRecord.races < tournament.maxRaces) {
        if (tournament.rules?.points?.isConsecutivePoints) { // streaking-chickens
          let secondPoints = tournamentRankingRecord.secondPoints + points;

          if (points === 0) {
            secondPoints = 0;
          }

          if (secondPoints > tournamentRankingRecord.points) {
            tournamentRankingRecord.points = secondPoints;
          }

          tournamentRankingRecord.secondPoints = secondPoints;
        } else if (tournament.rules?.points?.basesAdvanced) { // home-run-hitters
          let secondPoints = tournamentRankingRecord.secondPoints + points;

          if (secondPoints >= tournament.rules.points.maxBasePoints) {
            tournamentRankingRecord.points += 1;
            secondPoints = 0;
          }

          tournamentRankingRecord.secondPoints = secondPoints;
        } else {
          tournamentRankingRecord.points += points;
        }
        // @ts-ignore
        tournamentRankingRecord[ordinals[position]] += 1; // first, second, etc...
      }

      tournamentRankingRecord.races += 1;

      await tournamentRankingRecord.save({ transaction: t });
    } else {
      const isRecordSecondPoints = tournament.rules?.points?.isConsecutivePoints || tournament.rules?.points?.basesAdvanced;
      let secondPoints = points;

      if (tournament.rules?.points?.basesAdvanced) { // home-run-hitters
        points = 0;
        if (secondPoints >= tournament.rules.points.maxBasePoints) {
          points = 1;
          secondPoints = 0;
        }
      }

      await TournamentRanking.create({
        tournamentId: tournament.id,
        chickenId,
        userWalletId,
        secondPoints: isRecordSecondPoints ? secondPoints : 0,
        points,
        group: groupName,
        [ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }

    if (tournament.rules?.points?.basesAdvanced && tournament.rules?.points?.firstPlaceBonus?.increaseRunsAllChickens && position === 1) { // home-run-hitters
      const chickenIds = await chickenService.getChickenIdsForUserWalletId(userWalletId);
      const otherChickenIds = chickenIds.filter((id) => id !== chickenId);
      const otherChickenRankings = await TournamentRanking.findAll({
        where: {
          chickenId: otherChickenIds,
          userWalletId,
          secondPoints: { [Op.gte]: 1 },
        },
        transaction: t,
      });

      for (const otherChickenTournamentRanking of otherChickenRankings) {
        otherChickenTournamentRanking.points += 1;
        otherChickenTournamentRanking.secondPoints = 0;

        await otherChickenTournamentRanking.save({ transaction: t });
      }
    }
  } catch (err) {
    log.error({
      func: 'trackTournamentRankings',
      raceId: race.id,
      tournamentId: tournament.id,
      chickenId,
      userWalletId,
      err,
    }, 'Error tracking tournament status');

    throw err;
  }
};

const trackTournament = async (tournamentRecord: Tournament, raceRecord: Race, transaction: Sequelize.Transaction) => {
  try {
    if (tournamentRecord.rules?.raceGroup && tournamentRecord.rules?.raceGroup !== raceRecord.group) {
      return;
    }

    const chickens = raceRecord.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);

    for (let i = chickens.length; i > 0; i -= 1) {
      await trackTournamentRankings(tournamentRecord, raceRecord, chickens, i, transaction);
    }

    await trackPosition(tournamentRecord, raceRecord, transaction);
    await raceRecord.update({
      tournamentId: tournamentRecord.id,
    }, { transaction });
  } catch (err) {
    log.error({
      func: 'trackTournament',
      raceId: raceRecord.id,
      tournamentId: tournamentRecord.id,
      err,
    }, 'Error Tracking Tournament');

    throw err;
  }
};

export const trackTournaments = async (raceRecord: Race, transaction: Sequelize.Transaction) => {
  if (raceRecord.fee === 0 || raceRecord.peckingOrder === ChickenPeckingOrder.CHICK) {
    return;
  }

  await raceRecord.reload({
    include: [{
      model: Terrain,
      attributes: ['name'],
    }, {
      model: Lane,
      as: 'lanes',
      include: [{
        model: Chicken,
      }, {
        model: UserWallet,
      }],
    }],
    transaction,
  });

  const endedAt = moment.utc(raceRecord.endsAt).toDate();
  const tournamentList = await Tournament.findAll({
    where: {
      startAt: { [Op.lte]: endedAt },
      endAt: { [Op.gte]: endedAt },
    },
  });

  for (const tournamentRecord of tournamentList) {
    await trackTournament(tournamentRecord, raceRecord, transaction);
  }
};

const getTournamentBadge = (tournamentBadges: TournamentBadge[], position: number) => {
  // Already sorted by prizePosition
  const prizePositions = tournamentBadges.map((tournamentBadge) => tournamentBadge.prizePosition);
  for (let i = 0; i < prizePositions.length; i += 1) {
    const prizePosition = prizePositions[i];
    if (position <= prizePosition) {
      return tournamentBadges[i];
    }
  }

  return null;
};

const rewardTournamentBadges = async (job: Job, tournament: Tournament, transaction: Sequelize.Transaction) => {
  const { id: tournamentId } = tournament;
  const tournamentRankingGroups = await TournamentRanking.findAll({
    attributes: ['group'],
    where: {
      tournamentId,
    },
    group: ['group'],
    transaction,
  });

  for (const { group } of tournamentRankingGroups) {
    const tournamentBadges = await TournamentBadge.findAll({
      where: {
        tournamentId,
      },
      order: [['prizePosition', 'ASC']],
    });
    if (tournamentBadges.length === 0) {
      return;
    }

    const lastTournamentBadge = tournamentBadges[tournamentBadges.length - 1];
    const lastPrizePosition = lastTournamentBadge.prizePosition;

    const tournamentRankings = await TournamentRanking.findAll({
      where: {
        tournamentId,
        group,
        position: {
          [Op.lte]: lastPrizePosition,
        },
      },
      transaction,
    });

    for (const tournamentRanking of tournamentRankings) {
      const { chickenId, position } = tournamentRanking;
      const tournamentBadge = getTournamentBadge(tournamentBadges, position);
      if (tournamentBadge) {
        const { id: tournamentBadgeId, toolTip } = tournamentBadge;
        await ChickenTournamentBadge.create({
          chickenId,
          tournamentBadgeId,
        }, { transaction });

        log.info({
          func: 'rewardTournamentBadges',
          tournamentId,
          group,
          chickenId,
          tournamentBadgeId,
        }, `Rewarded ${toolTip} to a chicken - ${chickenId}`);
      }
    }
  }

  await job.log('Rewarded tournament badges for the current tournament');
};

const finishCurrentTournament = async (job: Job, tournament: Tournament, transaction: Sequelize.Transaction) => {
  await rewardTournamentBadges(job, tournament, transaction);

  await tournament.update({
    status: TournamentStatus.Completed,
  }, { transaction });

  const { id: tournamentId } = tournament;

  await job.update({
    tournamentId,
  });

  log.info({
    func: 'finishCurrentTournament',
    tournamentId,
  }, 'Finished Current Tournament');
};

const finishTournaments = async (job: Job, transaction: Sequelize.Transaction) => {
  const tournaments = await Tournament.findAll({
    where: {
      status: TournamentStatus.Live,
      endAt: {
        [Op.lte]: moment.utc().toDate(),
      },
    },
    transaction,
  });

  const tournamentIds = tournaments.map((tournament) => tournament.id);
  await job.update({
    tournamentIds,
  });

  if (tournaments.length === 0) {
    return;
  }

  for (const tournament of tournaments) {
    await finishCurrentTournament(job, tournament, transaction);
  }
};

const startTournament = async (job: Job, transaction: Sequelize.Transaction) => {
  const currentTournament = await Tournament.findOne({
    where: {
      status: TournamentStatus.Pending,
      startAt: {
        [Op.lte]: moment.utc().toDate(),
      },
    },
    order: [['id', 'ASC']],
    transaction,
  });

  if (!currentTournament) {
    return;
  }

  await currentTournament.update({
    status: TournamentStatus.Live,
  }, { transaction });

  log.info({
    func: 'startTournament',
    startAt: currentTournament.startAt,
    endAt: currentTournament.endAt,
  }, 'Started Current Tournament');

  await job.update({
    currentTournamentId: currentTournament.id,
  });
};

export const updateTournamentStatus = async (job: Job) => {
  try {
    await job.progress(0);

    await Tournament.sequelize.transaction(async (t) => {
      await finishTournaments(job, t);
      await startTournament(job, t);
    });

    await job.progress(100);
  } catch (err) {
    log.error({
      func: 'updateTournamentStatus',
      err,
    }, 'Update Tournament Status Error');

    await job.log(`updateTournamentStatus Error ${err}`);

    throw err;
  }
};
