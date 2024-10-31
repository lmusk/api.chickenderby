import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { ChickenBaseBody } from '../../types/chickens/chickenBaseBody';

class BaldChickenHuntTournamentService extends TournamentBaseService {
  constructor() {
    super('bald-chicken-hunt');
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      const chickens = race.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);

      const baldChickens = chickens.filter((chicken) => chicken.baseBody === ChickenBaseBody.BaldChicken);

      if (!baldChickens.length) {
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

  multiplePoints(race: Race, points: number) {
    if (race.prizePoolUSD >= 40) {
      return 10 * points;
    }

    if (race.prizePoolUSD >= 20) {
      return 5 * points;
    }

    if (race.prizePoolUSD >= 10) {
      return 3 * points;
    }

    return points;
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

      const groupName = 'All';
      const beatBaldChickens = chickens.slice(position, chickens.length).filter((c) => c.baseBody === ChickenBaseBody.BaldChicken);
      const points = beatBaldChickens.length;

      const finalPoints = this.multiplePoints(race, points);
      let secondPoints = 0;

      if (chicken.baseBody === ChickenBaseBody.BaldChicken) {
        secondPoints = this.multiplePoints(race, 1);
      }

      await this.trackTournamentRanking(tournamentRankingCriteria, race, finalPoints, secondPoints, position, chickenId, userWalletId, groupName, t);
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

  async trackTournamentRanking(tournamentRankingCriteria: Sequelize.WhereOptions, race: Race, points: number, secondPoints: number, position: number, chickenId: number, userWalletId: string, groupName: string, t: Sequelize.Transaction) {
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
      secondPoints,
      racePosition: position,
      groupName,
      prevPoints: tournamentRankingRecord?.points || 0,
      prevSecondPoints: tournamentRankingRecord?.secondPoints || 0,
      prevRaces: tournamentRankingRecord?.races || 0,
      prevRanking: tournamentRankingRecord?.position,
    }, 'Tracking tournament status');

    if (tournamentRankingRecord) {
      tournamentRankingRecord.points = Math.min(tournamentRankingRecord.points + points, 1500);
      tournamentRankingRecord.secondPoints += secondPoints;

      if (position) {
        // @ts-ignore
        tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
        tournamentRankingRecord.races += 1;
      }
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId,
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

export const baldChickenHuntTournamentService = new BaldChickenHuntTournamentService();
