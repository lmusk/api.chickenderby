import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { ChickenStatus } from '../../types/chickens/chickenStatus';

const goldTickets = [10, 5, 3];

class FusionFestTournament extends TournamentBaseService {
  constructor() {
    super('fusion-fest');
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      const chickens = race.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);

      await race.update({
        tournamentId: this.tournament.id,
      }, { transaction });

      for (let i = chickens.length; i > 0; i -= 1) {
        await this.trackTournamentRankings(race, chickens, i, transaction);
      }

      await this.trackPosition(race, transaction);
    } catch (err) {
      log.error({
        func: 'trackTournament',
        raceId: race.id,
        tournamentId: this.tournament.id,
        err,
      }, 'Error Tracking Tournament');

      throw err;
    }
  }

  async trackPosition(race: Race, t: Sequelize.Transaction): Promise<void> {
    try {
      const tournamentRankingGroup = await TournamentRanking.findAll({
        attributes: ['group'],
        where: {
          tournamentId: this.tournament.id,
        },
        group: ['group'],
        transaction: t,
      });

      for (const { group } of tournamentRankingGroup) {
        const tournamentRankingRecords = await TournamentRanking.findAll({
          attributes: {
            include: [[Sequelize.literal('points + secondPoints'), 'total']],
          },
          where: {
            tournamentId: this.tournament.id,
            group,
          },
          order: [
            ['total', 'desc'],
            ['points', 'desc'],
            ['secondPoints', 'desc'],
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
        tournamentId: this.tournament.id,
        err,
      }, 'Error Change order of position for tournament');

      throw err;
    }
  }

  async trackTournamentRankings(race: Race, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const chicken = chickens[position - 1];
    const chickenId = chicken.id;
    const { lanes } = race;
    const lane = lanes.find((item) => item.chickenId === chickenId);
    const { userWalletId } = lane;

    try {
      let points = chickens.filter((chicken) => chicken.status === ChickenStatus.FusionResult).length;
      let goldPoints = goldTickets[position - 1] || 0;

      if (race.prizePoolUSD >= 15) {
        points *= 2;
        goldPoints *= 2;
      }

      const tournamentRankingRecord = await TournamentRanking.findOne({
        where: {
          chickenId,
          tournamentId: this.tournament.id,
          userWalletId,
          group: race.peckingOrder,
        },
        transaction: t,
      });

      await this.trackTournamentRanking(tournamentRankingRecord, race, points, goldPoints, position, chicken, userWalletId, race.peckingOrder, t);
    } catch (err) {
      log.error({
        func: 'trackTournamentRankings',
        raceId: race.id,
        tournamentId: this.tournament.id,
        chickenId,
        userWalletId,
        err,
      }, 'Error tracking tournament status');

      throw err;
    }
  }

  async trackTournamentRanking(tournamentRankingRecord: TournamentRanking, race: Race, points: number, secondPoints: number, position: number, chicken: Chicken, userWalletId: string, groupName: string | null, t: Sequelize.Transaction) {
    log.info({
      func: 'trackTournamentRankings',
      raceId: race.id,
      tournamentId: this.tournament.id,
      chickenId: chicken.id,
      userWalletId,
      points,
      secondPoints,
      racePosition: position,
      groupName,
      prevPoints: tournamentRankingRecord?.points || 0,
      prevSecondPoints: tournamentRankingRecord?.secondPoints || 0,
      prevRaces: tournamentRankingRecord?.races || 0,
      prevRanking: tournamentRankingRecord?.position,
    }, 'Tracking tournament status');

    if (tournamentRankingRecord) {
      tournamentRankingRecord.points += points;
      // @ts-ignore
      tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
      tournamentRankingRecord.races += 1;
      tournamentRankingRecord.secondPoints += secondPoints;
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId: chicken.id,
        userWalletId,
        points,
        secondPoints,
        group: groupName,
        [this.ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }
  }
}

export const fusionFestTournament = new FusionFestTournament();
