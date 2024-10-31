import Sequelize from 'sequelize';

const { Op } = Sequelize;

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';
import { ChickenBaseBody } from '../../types/chickens/chickenBaseBody';
import { ChickenWattleColor } from '../../types/chickens/chickenWattleColor';
import { ChickenBeakColor } from '../../types/chickens/chickenBeakColor';

const raffleBaseBodies = [
  ChickenBaseBody.MerahRed,
  ChickenBaseBody.CherryDusk,
  ChickenBaseBody.JokersJade,
  ChickenBaseBody.ScreaminGreen,
  ChickenBaseBody.ManicMint,
  ChickenBaseBody.WildMoss,
  ChickenBaseBody.EnglishMustard,
  'Translucent Red', // not available yet
  'Translucent Green', // not available yet
  'Translucent Yellow', // not available yet
];

const raffleCombColors: string[] = [
  ChickenWattleColor.Green,
  ChickenWattleColor.Red,
  ChickenWattleColor.Yellow,
];

const raffleWattleColors: string[] = [
  ChickenWattleColor.Green,
  ChickenWattleColor.Red,
  ChickenWattleColor.Yellow,
];

const raffleBeakColors = [
  ChickenBeakColor.Yellow,
  'Dragon', // not available yet
];

const raffleBeakAccessories = [
  'Rose', // not available yet
];

class ReggaebowTournament extends TournamentBaseService {
  constructor() {
    super('reggaebow');
  }

  actualPointsRacesCount = process.env.NODE_ENV === 'production' ? 40 : 5;
  ticketPerRacesCount = process.env.NODE_ENV === 'production' ? 10 : 2;

  getPointsByChicken(chicken: Chicken) {
    let points = 0;

    if (raffleBaseBodies.includes(chicken.baseBody)) {
      points += 1;
    }

    if (raffleCombColors.includes(chicken.combColor)) {
      points += 1;
    }

    if (raffleWattleColors.includes(chicken.wattleColor)) {
      points += 1;
    }

    if (raffleBeakColors.includes(chicken.beakColor)) {
      points += 1;
    }

    if (raffleBeakAccessories.includes(chicken.beakAccessory)) {
      points += 1;
    }

    return points;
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

      if (!tournamentRankingRecord?.races || tournamentRankingRecord.races < this.tournament.maxRaces) {
        // best 40 positions in 80 races
        const first80Lanes = await Lane.findAll({
          attributes: ['raceId', 'position', 'chickenId'],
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
          limit: this.tournament.maxRaces,
          transaction: t,
        });

        const data = [];

        for (const entry of first80Lanes) {
          const beatsLanes = await Lane.findAll({
            where: {
              raceId: entry.raceId,
              position: { [Op.gt]: entry.position },
            },
            include: [{
              model: Chicken,
            }],
            transaction: t,
          });

          const beatsLanesPoints = beatsLanes.reduce((total, current) => total + this.getPointsByChicken(current.chicken), 0);
          data.push(beatsLanesPoints);
        }

        const top40Points = data.sort((a, b) => b - a).slice(0, this.actualPointsRacesCount);
        points = top40Points.reduce((total, current) => total + current, 0);
      } else {
        points = tournamentRankingRecord.points;
      }

      await this.trackTournamentRanking(tournamentRankingRecord, race, points, position, chicken, userWalletId, race.peckingOrder, t);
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

  async trackTournamentRanking(tournamentRankingRecord: TournamentRanking, race: Race, points: number, position: number, chicken: Chicken, userWalletId: string, groupName: string | null, t: Sequelize.Transaction) {
    log.info({
      func: 'trackTournamentRankings',
      raceId: race.id,
      tournamentId: this.tournament.id,
      chickenId: chicken.id,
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
      tournamentRankingRecord.secondPoints = Math.floor(tournamentRankingRecord.races / this.ticketPerRacesCount) * this.getPointsByChicken(chicken);
      await tournamentRankingRecord.save({ transaction: t });
    } else {
      await TournamentRanking.create({
        tournamentId: this.tournament.id,
        chickenId: chicken.id,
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

export const reggaebowTournament = new ReggaebowTournament();
