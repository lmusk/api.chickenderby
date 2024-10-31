/* eslint-disable consistent-return */
/* eslint-disable class-methods-use-this */
import * as moment from 'moment-timezone';
import Sequelize from 'sequelize';

import { Race } from '../../sequelize/models/Race';
import { Tournament } from '../../sequelize/models/Tournament';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { UserWallet } from '../../sequelize/models/UserWallet';
import { Terrain } from '../../sequelize/models/Terrain';
import { Lane } from '../../sequelize/models/Lane';
import { Chicken } from '../../sequelize/models/Chicken';

import { log } from '../../utils';
import { ChickenPeckingOrder } from '../../types/chickens/chickenPeckingOrder';

const { Op } = Sequelize;

export class TournamentBaseService {
  url: string;

  tournament: Tournament;

  ordinals = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

  constructor(url: string) {
    this.url = url;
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

  async getTournament(raceRecord: Race, transaction: Sequelize.Transaction, allowFree = false) {
    this.tournament = null;

    if (!allowFree && (raceRecord.fee === 0 || raceRecord.peckingOrder === ChickenPeckingOrder.CHICK)) {
      return;
    }

    await raceRecord.reload({
      include: [{
        model: Terrain,
        attributes: ['name'],
      }, {
        model: Lane,
        as: 'lanes',
        include: [{
          model: Chicken,
        }, {
          model: UserWallet,
        }],
      }],
      transaction,
    });

    const endedAt = moment.utc(raceRecord.endsAt).toDate();

    this.tournament = await Tournament.findOne({
      where: {
        url: this.url,
        startAt: { [Op.lte]: endedAt },
        endAt: { [Op.gte]: endedAt },
      },
    });
  }
}
