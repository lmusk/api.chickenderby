import Sequelize from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';

import teamList from './data/sportsTeam.json';

const pointMap = [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
const flockNames = [
  'Bawkers',
  'Eggomaniacs',
  'Fastbeaks',
  'Winged Warriors',
];

class SportsFansTournament extends TournamentBaseService {
  constructor() {
    super('sports-fans');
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

  getRandomFlockName() {
    return flockNames[Math.floor(Math.random() * flockNames.length)];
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
      const flock = teamList.find(
        (item) => item.userWalletId.toUpperCase() === userWalletId.toUpperCase(),
      );
      let flockName = flock?.team;

      if (process.env.NODE_ENV !== 'production') {
        // in dev mode, assign random flock
        const tournamentRankingRecord = await TournamentRanking.findOne({
          where: {
            tournamentId: this.tournament.id,
            userWalletId,
          },
          transaction: t,
        });

        if (tournamentRankingRecord) {
          flockName = tournamentRankingRecord.group;
        } else {
          flockName = this.getRandomFlockName();
        }
      }

      // Wallets that have yet to run any races in Chicken Derby will not be eligible for this tournament and do not receive a Flock.
      if (!flockName) {
        return;
      }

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

      const firstChickenLane = firstChickenRace?.lanes[0];
      // Once a chicken has ran at least 1 race in this tournament, then that chicken is unable to score points for their player in any other wallet.
      if (firstChickenLane && firstChickenLane?.userWalletId !== userWalletId) {
        return;
      }

      let points = 0;

      const tournamentRankingRecord = await TournamentRanking.findOne({
        where: {
          tournamentId: this.tournament.id,
          userWalletId,
          group: flockName,
        },
        transaction: t,
      });

      await lane.update(
        {
          tournamentId: this.tournament.id,
        },
        { transaction: t },
      );

      //  Each player’s best 200 races during the tournament are counted.
      const top200Lanes = await Lane.findAll({
        where: {
          userWalletId,
          tournamentId: this.tournament.id,
        },
        limit: process.env.NODE_ENV === 'production' ? 200 : 10,
        order: [['position', 'ASC']],
        transaction: t,
      });

      points = top200Lanes.reduce((total, lane) => {
        return total + pointMap[lane.position - 1];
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

export const sportsFansTournamentService = new SportsFansTournament();
