import Sequelize from 'sequelize';
import * as moment from 'moment-timezone';

import { log } from '../../utils';
import { TournamentBaseService } from './tournamentBaseService';

import { Race } from '../../sequelize/models/Race';
import { TournamentRanking } from '../../sequelize/models/TournamentRanking';
import { Chicken } from '../../sequelize/models/Chicken';
import { Lane } from '../../sequelize/models/Lane';
import { LaneClothing } from '../../sequelize/models/LaneClothing';
import { Terrain } from '../../sequelize/models/Terrain';
import { Result } from '../../sequelize/models/Result';

import { ChickenTalent } from '../../types/chickens/chickenTalent';
import { ChickenEyesType } from '../../types/chickens/chickenEyesType';

const { Op } = Sequelize;

const firstTalentAnimations: string[] = [
  'Anvil_Throw',
  'BlueRooster_Drink',
  'Chickenapult_Spawn',
  'Dig_Dive',
  'CK-47_Draw',
  'Coober_Call',
  'Flight_TakeOff',
  'Growth_Grow',
  'Machete_Draw',
  'Rollerblades_Spawn',
  'Teleporter_Button_Press',
  'BlueEgg_Launch',
  'FanGroup_Startle',
  'Helicopter_Mount_Ladder',
  'Jetpack_TransitionRed',
  'Jetpack_Transition',
  'ColdSnap_Manta',
  'Devolution_Transform',
  'MovingWalkway_GetOn',
  'BlackHole_Spit',
  'RoyalProcession_Appear',
  'FeatherRain_Call',
  'RunicBlink_Disappear',
];

class CharliesChallenges extends TournamentBaseService {
  maxPoints = 100;
  challengePoints = [2, 4, 1, 10, 1, 3,  1];
  challengeGoals = [10, 8, 30, 10, 10, 6, 20];

  constructor() {
    super('charlies-challenges');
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

  getChallengeNumber() {
    const startTime = moment.utc(this.tournament.startAt);
    const now = moment.utc();

    const duration = now.diff(startTime, 'minutes', false);

    return Math.floor((duration / this.tournament.rules.challengeDuration) % this.tournament.rules.challengeCount) + 1;
  }

  points(value: number) {
    return Math.min(value, this.maxPoints);
  }

  star(value: number, challenge: number) {
    return value >= this.challengeGoals[challenge - 1];
  }

  challengePoint(challenge: number) {
    return this.challengePoints[challenge - 1];
  }

  existingPoints(challenge: number, tournamentRanking: TournamentRanking) {
    if (!tournamentRanking.data) {
      return 0;
    }

    return tournamentRanking.data[this.ordinals[challenge]]?.points || 0;
  }

  timelines(challenge: number) {
    const data = [];
    const now = moment.utc();
    const startTime = moment.utc(this.tournament.startAt);
    const tournamentEndTime = moment.utc(this.tournament.endAt);
    let index = 0;
    while (true) {
      startTime.add(this.tournament.rules.challengeDuration, 'minutes');
      index += 1;

      if (index % this.tournament.rules.challengeCount === challenge || (challenge === this.tournament.rules.challengeCount && index % this.tournament.rules.challengeCount === 0)) {
        data.push({
          startTime: startTime.clone().subtract(this.tournament.rules.challengeDuration, 'minutes').toDate(),
          endTime: startTime.clone().subtract(1, 'second').toDate(),
        });
      }

      if (startTime.isSameOrAfter(tournamentEndTime) || startTime.isSameOrAfter(now)) {
        break;
      }
    }

    return data;
  }

  // Race in unique locations
  async getFirstChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const endsAtCriteria = this.timelines(challenge).map((timeline) => ({
      endsAt: { [Op.between]: [timeline.startTime, timeline.endTime] },
    }));

    const locationsCount = await Race.count({
      where: {
        tournamentId: this.tournament.id,
        [Op.or]: endsAtCriteria,
      },
      include: [{
        model: Lane,
        where: {
          chickenId: chicken.id,
          userWalletId,
        },
      }],
      distinct: true,
      col: 'name',
      transaction: t,
    });

    return this.points(locationsCount * this.challengePoint(challenge));
  }

  // Finish 6th/7th
  async getSecondChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    if (![6,7].includes(position)) {
      return this.existingPoints(challenge, tournamentRanking);
    }

    return this.points(this.challengePoint(challenge) + this.existingPoints(challenge, tournamentRanking));
  }

  // Beat unnamed chickens
  async getThirdChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const beatsCount = chickens.slice(position, chickens.length).filter((entry) => !entry.namedAt).length;
    const beatsPoints = beatsCount * this.challengePoint(challenge);
    return this.points(beatsPoints + this.existingPoints(challenge, tournamentRanking));
  }

  // Race on each terrain
  async getFourthChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const terrains = await Terrain.findAll({
      attributes: ['id'],
    });

    const endsAtCriteria = this.timelines(challenge).map((timeline) => ({
      endsAt: { [Op.between]: [timeline.startTime, timeline.endTime] },
    }));

    const races = await Race.findAll({
      attributes: ['id', 'terrainId'],
      where: {
        tournamentId: this.tournament.id,
        [Op.or]: endsAtCriteria,
      },
      include: [{
        model: Lane,
        where: {
          chickenId: chicken.id,
          userWalletId,
        },
      }],
      transaction: t,
    });

    const result = terrains
      .map((terrain) => ({
        id: terrain.id,
        count: races.filter((entry) => entry.terrainId === terrain.id)?.length || 0,
      })).reduce((value, current) => ({
        ...value,
        [current.id]: current.count,
      }), {});

    const minCount = Math.min(...Object.values<number>(result));
    return this.points(minCount * this.challengePoint(challenge));
  }

  // Podium with wearables
  async getFifthChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    if (![1,2,3].includes(position)) {
      return this.existingPoints(challenge, tournamentRanking);
    }

    const { lanes } = race;
    const lane = lanes.find((item) => item.chickenId === chicken.id);

    const clothingCount = await LaneClothing.count({
      where: {
        laneId: lane.id,
      },
      transaction: t,
    });

    const clothingPoints = clothingCount * this.challengePoint(challenge);

    return this.points(clothingPoints + this.existingPoints(challenge, tournamentRanking));
  }

  // Use your talent
  async getSixthChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const result = await Result.findOne({
      where: {
        raceId: race.id,
      },
      transaction: t,
    });

    const chickenSegments = result.raceProfiles.find((entry) => entry.chickenId === chicken.id)?.segments || [];
    const talentSegments = chickenSegments.filter((segment: any) => firstTalentAnimations.includes(segment.segmentChickenAnimation));
    // for BlueEgg with buttons eyes, it launch eggs twice. so we need to count half.
    const talentCount = chicken.talent === ChickenTalent.BlueEgg && chicken.eyesType === ChickenEyesType.Buttons ? talentSegments.length / 2 : talentSegments.length;
    const talentPoints = talentCount * this.challengePoint(challenge);
    return this.points(talentPoints + this.existingPoints(challenge, tournamentRanking));
  }

  // Win money
  async getSeventhChallengePoints(challenge: number, tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    if (![1,2,3].includes(position)) {
      this.existingPoints(challenge, tournamentRanking);
    }

    const endsAtCriteria = this.timelines(challenge).map((timeline) => ({
      endsAt: { [Op.between]: [timeline.startTime, timeline.endTime] },
    }));

    const lanes = await Lane.findAll({
      where: {
        chickenId: chicken.id,
        userWalletId,
        position: { [Op.lte]: 3 },
      },
      include: [{
        model: Race,
        where: {
          tournamentId: this.tournament.id,
          peckingOrder: race.peckingOrder,
          [Op.or]: endsAtCriteria,
        },
      }],
      transaction: t,
    });

    const earnings = lanes.reduce((total, lane) => total + lane.raceEarnings, 0);
    const earningsPoints = Math.floor((earnings / 0.5)) * this.challengePoint(challenge);

    return this.points(earningsPoints);
  }


  async trackTournamentRankingsByChallenge(tournamentRanking: TournamentRanking, race: Race, chicken: Chicken, userWalletId: string, chickens: Chicken[], position: number, t: Sequelize.Transaction) {
    const challenge = this.getChallengeNumber();
    try {
      let points = 0;
      switch (challenge) {
        case 1:
          points = await this.getFirstChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 2:
          points = await this.getSecondChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 3:
          points = await this.getThirdChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 4:
          points = await this.getFourthChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 5:
          points = await this.getFifthChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 6:
          points = await this.getSixthChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        case 7:
          points = await this.getSeventhChallengePoints(challenge, tournamentRanking, race, chicken, userWalletId, chickens, position, t);
          break;
        default:
          break;
      }

      const tournamentData = {
        ...tournamentRanking?.data || {},
        [this.ordinals[challenge]]: {
          points,
          star: this.star(points, challenge),
        },
      };

      const values = Object.values<{ points: number, star: boolean }>(tournamentData);
      const totalPoints = values.reduce((total, entry) => total + entry.points, 0);
      const starCount = values.filter((item) => item.star).length;

      // @ts-ignore
      tournamentRanking[this.ordinals[position]] += 1; // first, second, etc...
      tournamentRanking.races += 1;
      tournamentRanking.secondPoints = starCount;
      tournamentRanking.points = totalPoints;
      tournamentRanking.data = tournamentData;
      await tournamentRanking.save({ transaction: t });
    } catch (err) {
      log.warn({
        func: 'trackTournamentRankingsByChallenge',
        raceId: race.id,
        tournamentId: this.tournament.id,
        chickenId: chicken.id,
        userWalletId,
        challenge,
        err,
      });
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
      let tournamentRankingRecord = await TournamentRanking.findOne({
        where: {
          chickenId,
          tournamentId: this.tournament.id,
          userWalletId,
          group: race.peckingOrder,
        },
        transaction: t,
      });

      if (!tournamentRankingRecord) {
        tournamentRankingRecord = await TournamentRanking.create({
          tournamentId: this.tournament.id,
          chickenId,
          userWalletId,
          points: 0,
          secondPoints: 0,
          group: race.peckingOrder,
        }, { transaction: t });
      }
      await this.trackTournamentRankingsByChallenge(tournamentRankingRecord, race, chicken, userWalletId, chickens, position, t);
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
}

export const charliesChallenges = new CharliesChallenges();
