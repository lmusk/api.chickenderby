import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';

class ClansOfHogmanayTournamentService extends TournamentBaseService {
  constructor() {
    super('clans-of-hogmanay');
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      const chickens = race.lanes.sort((a, b) => a.position - b.position).map((lane) => lane.chicken);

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

      // Each time a chicken runs in a paid entry race, that chicken gets +1 Race
      let points = 1;

      const userChickenLanes = lanes.filter((l) => l.userWalletId === userWalletId);
      const userPodiumChickenLanes = userChickenLanes.filter((l) => l.position <= 3);

      if (userChickenLanes.length >= 2) {
        if (userPodiumChickenLanes.length >= 2) {
          // If there are 2 or more chickens from the same wallet in a race, and 2 or more of them podiums, each of those chickens get +4 Races each instead.
          points = 4;
        } else if (userPodiumChickenLanes.length === 1) {
          // If there are 2 or more chickens from the same wallet in a race, and one of them podiums (finishes Top 3), each of those chickens get +2 Races each instead.
          points = 2;
        }
      }

      await this.trackTournamentRanking(tournamentRankingCriteria, race, points, position, chickenId, userWalletId, null, t);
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

export const clansOfHogmanayTournamentService = new ClansOfHogmanayTournamentService();
