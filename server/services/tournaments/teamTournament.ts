import Sequelize from 'sequelize';
import * as _ from 'lodash';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';

const positionsByLanes: { [capacity: number]: number[] } = {
  [10]: [25, 20, 15, 10, 7, 5, 4, 3, 2, 1],
  [12]: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
};

class TeamTournament extends TournamentBaseService {
  constructor() {
    super('vampires-vs-werewolves');
  }

  get teams(): string[] {
    return this.tournament.rules?.teams || [];
  }

  get bestRaces(): number {
    return this.tournament.rules.points?.bestRaces || 0;
  }

  getPoints(race: Race) {
    const p = positionsByLanes[race.maxCapacity];

    if (p) {
      return p;
    }

    return positionsByLanes[12];
  }

  async trackTournament(race: Race, transaction: Sequelize.Transaction) {
    try {
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      const chickens = race.lanes
        .sort((a, b) => a.position - b.position)
        .map((lane) => lane.chicken);

      await race.update(
        {
          tournamentId: this.tournament.id,
        },
        { transaction },
      );

      for (let i = chickens.length; i > 0; i -= 1) {
        await this.trackTournamentRankings(race, chickens, i, transaction);
      }

      await this.trackPosition(race, transaction);
      await this.trackSecondPosition(race, transaction);
    } catch (err) {
      log.error(
        {
          func: 'trackTournament',
          raceId: race.id,
          tournamentId: this.tournament.id,
          err,
        },
        'Error Tracking Tournament',
      );

      throw err;
    }
  }

  async trackSecondPosition(race: Race, t: Sequelize.Transaction) {
    try {
      const tournamentRankingRecords = await TournamentRanking.findAll({
        where: {
          tournamentId: this.tournament.id,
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

        await record.update(
          {
            secondPoints: i + 1,
          },
          { transaction: t },
        );
      }
    } catch (err) {
      log.error(
        {
          func: 'trackSecondPosition',
          raceId: race.id,
          tournamentId: this.tournament.id,
          err,
        },
        'Error Change order of second position for tournament',
      );

      throw err;
    }
  }

  async getFlockName(t: Sequelize.Transaction) {
    const records = await TournamentRanking.findAll({
      attributes: [
        'group',
        [Sequelize.fn('sum', Sequelize.col('points')), 'points'],
        [Sequelize.fn('sum', Sequelize.col('races')), 'races'],
        [Sequelize.fn('count', Sequelize.col('userWalletId')), 'players'],
      ],
      where: {
        tournamentId: this.tournament.id,
      },
      transaction: t,
      group: ['group'],
    });

    const groups = this.teams.map((team) => {
      const record = records.find((record) => record.group === team);

      if (record) {
        return record.toJSON();
      }

      return {
        group: team,
        points: 0,
        races: 0,
        players: 0,
      };
    });

    const sortedGroups = _.sortBy(groups, ['players', 'points', 'races']);

    return sortedGroups[0].group;
  }

  async trackTournamentRankings(
    race: Race,
    chickens: Chicken[],
    position: number,
    t: Sequelize.Transaction,
  ) {
    const chicken = chickens[position - 1];
    const chickenId = chicken.id;
    const { lanes } = race;
    const lane = lanes.find((item) => item.chickenId === chicken.id);
    const { userWalletId } = lane;

    try {
      const firstChickenRace = await Race.findOne({
        where: {
          tournamentId: this.tournament.id,
        },
        include: [
          {
            model: Lane,
            as: 'lanes',
            where: {
              tournamentId: this.tournament.id,
              chickenId,
            },
            required: true,
          },
        ],
        order: [['endsAt', 'ASC']],
        transaction: t,
      });

      const tournamentRankingRecord = await TournamentRanking.findOne({
        where: {
          tournamentId: this.tournament.id,
          userWalletId,
        },
        transaction: t,
      });

      let flockName = tournamentRankingRecord?.group;

      if (!flockName) {
        flockName = await this.getFlockName(t);
      }

      const firstChickenLane = firstChickenRace?.lanes[0];
      // Once a chicken has ran at least 1 race in this tournament, then that chicken is unable to score points for their player in any other wallet.
      if (firstChickenLane && firstChickenLane?.userWalletId !== userWalletId) {
        return;
      }

      let points = 0;

      await lane.update(
        {
          tournamentId: this.tournament.id,
        },
        { transaction: t },
      );

      //  Each player’s best x races during the tournament are counted.
      const topLanes = await Lane.findAll({
        where: {
          userWalletId,
          tournamentId: this.tournament.id,
        },
        include: [Race],
        limit: this.bestRaces,
        order: [['position', 'ASC']],
        transaction: t,
      });

      points = topLanes.reduce((total, lane) => {
        const positionPoints = this.getPoints(lane.race);

        return total + positionPoints[lane.position - 1];
      }, 0);

      await this.trackTournamentRanking(
        tournamentRankingRecord,
        race,
        points,
        position,
        userWalletId,
        chickenId,
        flockName,
        t,
      );
    } catch (err) {
      log.error(
        {
          func: 'trackTournamentRankings',
          raceId: race.id,
          tournamentId: this.tournament.id,
          chickenId,
          userWalletId,
          err,
        },
        'Error tracking tournament status',
      );

      throw err;
    }
  }

  async trackTournamentRanking(
    tournamentRankingRecord: TournamentRanking,
    race: Race,
    points: number,
    position: number,
    userWalletId: string,
    chickenId: number,
    groupName: string | null,
    t: Sequelize.Transaction,
  ) {
    log.info(
      {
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
      },
      'Tracking tournament status',
    );

    if (tournamentRankingRecord) {
      tournamentRankingRecord.points = points;
      // @ts-ignore
      tournamentRankingRecord[this.ordinals[position]] += 1; // first, second, etc...
      tournamentRankingRecord.races += 1;
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create(
        {
          tournamentId: this.tournament.id,
          userWalletId,
          points,
          secondPoints: 0,
          group: groupName,
          [this.ordinals[position]]: 1, // first, second, etc...
          races: 1,
        },
        { transaction: t },
      );
    }
  }
}

export const teamTournament = new TeamTournament();
