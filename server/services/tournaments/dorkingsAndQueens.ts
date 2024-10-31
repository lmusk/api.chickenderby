import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { ChickenHeritage } from '../../types/chickens/chickenHeritage';
import { ChickenGender } from '../../types/chickens/chickenGender';

class DorkingsAndQueensTournamentService extends TournamentBaseService {
  constructor() {
    super('dorkings-and-queens');
  }

  getDorkingPairCount(chickens: Chicken[]) {
    const dorkingChickens = chickens.filter((chicken) => chicken.heritage === ChickenHeritage.Dorking);
    const henDorkingsCount = dorkingChickens.filter((chicken) => chicken.gender === ChickenGender.Hen).length;
    const roosterDorkingsCount = dorkingChickens.filter((chicken) => chicken.gender === ChickenGender.Rooster).length;

    return Math.min(henDorkingsCount, roosterDorkingsCount);
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }


      const chickens = race.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);
      const dorkingPairCount = this.getDorkingPairCount(chickens);
      if (dorkingPairCount === 0) {
        return;
      }

      for (let i = chickens.length; i > 0; i -= 1) {
        await this.trackTournamentRankings(race, chickens, i, transaction);
      }

      await this.trackPosition(race, transaction);

      await race.update({
        tournamentId: this.tournament.id,
      }, { transaction });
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

  async trackPosition(race: Race, t: Sequelize.Transaction) {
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
          where: {
            tournamentId: this.tournament.id,
            group,
          },
          order: [
            ['points', 'desc'],
            ['races', 'desc'],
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
      const tournamentRankingCriteria = {
        chickenId,
        tournamentId: this.tournament.id,
        userWalletId,
      };

      let points = this.getDorkingPairCount(chickens);

      if (race.prizePoolUSD >= 15) {
        points *= 2;
      }

      await this.trackTournamentRanking(tournamentRankingCriteria, race, points, position, chickenId, userWalletId, race.peckingOrder, t);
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

  async trackTournamentRanking(tournamentRankingCriteria: Sequelize.WhereOptions, race: Race, points: number, position: number, chickenId: number, userWalletId: string, groupName: string | null, t: Sequelize.Transaction) {
    const tournamentRankingRecord = await TournamentRanking.findOne({
      where: {
        ...tournamentRankingCriteria,
        group: groupName,
      },
      transaction: t,
    });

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
      tournamentRankingRecord.races += 1;
      tournamentRankingRecord.points += points;
      tournamentRankingRecord.secondPoints = tournamentRankingRecord.points / tournamentRankingRecord.races;
      // @ts-ignore
      tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId,
        userWalletId,
        points,
        secondPoints: points,
        group: groupName,
        [this.ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }
  }
}

export const dorkingsAndQueensTournamentService = new DorkingsAndQueensTournamentService();
