import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';

const pointMap = [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];

class HundredKTournamentService extends TournamentBaseService {
  constructor() {
    super('100k-tournament');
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

  async trackTournamentRankings(race: Race, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const chicken = chickens[position - 1];
    const chickenId = chicken.id;
    const { lanes } = race;
    const lane = lanes.find((item) => item.chickenId === chickenId);
    const { userWalletId } = lane;

    try {
      let points = 0;

      const tournamentRankingRecord = await TournamentRanking.findOne({
        where: {
          chickenId,
          tournamentId: this.tournament.id,
          userWalletId,
          group: race.peckingOrder,
        },
        transaction: t,
      });

      if (!tournamentRankingRecord?.races || tournamentRankingRecord.races < 100) {
        // best 50 positions in 100 races
        const top50Lanes = await Lane.findAll({
          where: {
            chickenId,
            userWalletId,
          },
          include: [{
            model: Race,
            where: {
              tournamentId: this.tournament.id,
              peckingOrder: race.peckingOrder,
            },
          }],
          limit: 50,
          order: [['position', 'ASC']],
          transaction: t,
        });

        points = top50Lanes.reduce((total, lane) => {
          return total + pointMap[lane.position - 1];
        }, 0);
      } else {
        points = tournamentRankingRecord.points;
      }

      await this.trackTournamentRanking(tournamentRankingRecord, race, points, position, chickenId, userWalletId, race.peckingOrder, t);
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

  async trackTournamentRanking(tournamentRankingRecord: TournamentRanking, race: Race, points: number, position: number, chickenId: number, userWalletId: string, groupName: string | null, t: Sequelize.Transaction) {
    log.info({
      func: 'trackTournamentRankings',
      raceId: race.id,
      tournamentId: this.tournament.id,
      chickenId,
      userWalletId,
      points,
      racePosition: position,
      groupName,
      prevPoints: tournamentRankingRecord?.points || 0,
      prevSecondPoints: tournamentRankingRecord?.secondPoints || 0,
      prevRaces: tournamentRankingRecord?.races || 0,
      prevRanking: tournamentRankingRecord?.position,
    }, 'Tracking tournament status');

    if (tournamentRankingRecord) {
      tournamentRankingRecord.points = points;
      // @ts-ignore
      tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
      tournamentRankingRecord.races += 1;
      tournamentRankingRecord.secondPoints = Math.floor(tournamentRankingRecord.races / 5);
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId,
        userWalletId,
        points,
        secondPoints: 0,
        group: groupName,
        [this.ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }
  }
}

export const hundredKTournamentService = new HundredKTournamentService();
