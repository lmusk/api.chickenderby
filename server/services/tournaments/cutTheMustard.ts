import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';

class CutTheMustardTournamentService extends TournamentBaseService {
  constructor() {
    super('cut-the-mustard');
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      const chickens = race.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);

      const englishMustardChickens = chickens.filter((chicken) => chicken.baseBody === 'English Mustard');

      if (!englishMustardChickens.length) {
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
      const beatEnglishMustardChickens = chickens.slice(position, chickens.length).filter((c) => c.baseBody === 'English Mustard');
      const points = beatEnglishMustardChickens.length;

      await this.trackTournamentRanking(tournamentRankingCriteria, race, points, position, chickenId, userWalletId, groupName, t);

      if (chicken.baseBody === 'English Mustard') {
        await this.trackTournamentRanking(tournamentRankingCriteria, race, 1, position, chickenId, userWalletId, race.peckingOrder, t);
      }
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

  async trackTournamentRanking(tournamentRankingCriteria: Sequelize.WhereOptions, race: Race, points: number, position: number, chickenId: number, userWalletId: string, groupName: string, t: Sequelize.Transaction) {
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
      tournamentRankingRecord.points += points;
      // @ts-ignore
      tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
      tournamentRankingRecord.races += 1;
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId,
        userWalletId,
        points,
        group: groupName,
        [this.ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }
  }
}

export const cutTheMustardTournamentService = new CutTheMustardTournamentService();
