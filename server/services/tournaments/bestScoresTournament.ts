import Sequelize, { Op, WhereOptions } from 'sequelize';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';
import { usdtToJewel } from '../exchangeService';

class BestScoresTournamentService extends TournamentBaseService {
  constructor() {
    super('');
  }
  async trackTournament(url: string, race: Race, transaction: Sequelize.Transaction) {
    try {
      this.url = url;
      await this.getTournament(race, transaction);

      if (!this.tournament) {
        return;
      }

      if (race.userId) {
        return; // ignore custom races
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

  async getPoints(rule: any, raceIds: number[], chickenId: number, chicken: Chicken, t: Sequelize.Transaction) {
    if (!rule) {
      return 0;
    }

    const raceWhere: WhereOptions<Race> = {
      id: { [Op.in]: raceIds },
    };

    if (rule.conditions) {
      const usdtToJewelPrice = usdtToJewel();

      for (const condition of rule.conditions) {
        if (condition.feeUSD_min) {
          raceWhere.feeJEWEL = { [Op.gte]: condition.feeUSD_min * usdtToJewelPrice };
        }

        if (condition.feeUSD_max) {
          raceWhere.feeJEWEL = { [Op.lte]: condition.feeUSD_max * usdtToJewelPrice };
        }
      }
    }

    const races = await Race.findAll({
      where: raceWhere,
      include: [{
        model: Lane,
        include: [{
          model: Chicken,
        }],
      }],
      transaction: t,
    });


    const pointList = races.map((r) => {
      let p = 0;
      const raceLanes = r.lanes.sort((a, b) => a.position - b.position);
      const laneChickens = raceLanes.map((l) => l.chicken);
      const chickenPosition = raceLanes.find((l) => l.chickenId === chickenId).position;
      const beatsChickens = laneChickens.slice(chickenPosition, laneChickens.length);
      if (rule?.beats?.includes('heritage')) {
        const heritageBeatChickens = beatsChickens.filter((c) => c.heritage === chicken.heritage);

        p += heritageBeatChickens.length;
      }

      if (rule?.beats?.includes('perfection')) {
        const perfectionBeatChickens = beatsChickens.filter((c) => c.perfection === chicken.perfection);

        p += perfectionBeatChickens.length;
      }

      if (rule?.beats?.includes('heritage') && rule?.beats?.includes('perfection')) {
        const heritageBeatChickens = beatsChickens.filter((c) => c.heritage === chicken.heritage && c.perfection === chicken.perfection);

        p += heritageBeatChickens.length;
      }

      if (rule?.positions?.length) {
        p += rule?.positions[chickenPosition - 1];
      }

      return p;
    });

    return pointList
      .sort((a, b) => b - a)
      .slice(0, (rule?.bestRaces || pointList.length))
      .reduce((total, point) => {
        return total + point;
      }, 0);
  }

  async trackTournamentRankings(race: Race, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const chicken = chickens[position - 1];
    const chickenId = chicken.id;
    const { lanes } = race;
    const lane = lanes.find((item) => item.chickenId === chickenId);
    const { userWalletId } = lane;

    try {
      let points = 0;
      let secondPoints = 0;

      let groupName = null;

      const tournamentRankingCriteria: Sequelize.WhereOptions = {
        chickenId,
        tournamentId: this.tournament.id,
        userWalletId,
      };


      if (this.tournament.groups?.length) {
        groupName = '';

        for (let i = 0; i < this.tournament.groups.length; i += 1) {
          const group = this.tournament.groups[i];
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

      const tournamentRankingRecord = await TournamentRanking.findOne({
        where: tournamentRankingCriteria,
        transaction: t,
      });

      if (!tournamentRankingRecord?.races || tournamentRankingRecord.races < this.tournament.maxRaces) {
        // best 50 positions in 100 races
        const raceCriteria: Sequelize.WhereOptions = {
          tournamentId: this.tournament.id,
        };

        if (this.tournament.groups.includes('peckingOrder')) {
          raceCriteria.peckingOrder = race.peckingOrder;
        }

        const races = await Race.findAll({
          attributes: ['id'],
          where: raceCriteria,
          include: [{
            model: Lane,
            where: {
              chickenId,
              userWalletId,
            },
          }],
          limit: this.tournament.maxRaces,
          transaction: t,
        });

        const raceIds = races.map((r) => r.id);

        points = await this.getPoints(this.tournament.rules.points, raceIds, chickenId, chicken, t);
        secondPoints = await this.getPoints(this.tournament.rules.secondPoints, raceIds, chickenId, chicken, t);
      } else {
        points = tournamentRankingRecord.points;
        secondPoints = tournamentRankingRecord.secondPoints;
      }

      await this.trackTournamentRanking(tournamentRankingRecord, race, points, secondPoints, position, chickenId, userWalletId, groupName, t);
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

  async trackTournamentRanking(tournamentRankingRecord: TournamentRanking, race: Race, points: number, secondPoints: number, position: number, chickenId: number, userWalletId: string, groupName: string | null, t: Sequelize.Transaction) {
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
      tournamentRankingRecord.points = points;
      tournamentRankingRecord.secondPoints = secondPoints;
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
        secondPoints,
        group: groupName,
        [this.ordinals[position]]: 1, // first, second, etc...
        races: 1,
      }, { transaction: t });
    }
  }
}

export const bestScoresTournamentService = new BestScoresTournamentService();
