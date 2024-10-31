const NP = require('number-precision');

const isPrizePoolFine = (race, racePrizePercent = 90) => {
  const { fee, prizePool, maxCapacity } = race;
  if (!fee) {
    return true;
  }

  const maxPrizePool = NP.strip(fee * maxCapacity * racePrizePercent / 100);
  return prizePool <= maxPrizePool;
};

const checkPrizePool = (race, racePrizePercent = 90) => {
  if (!isPrizePoolFine(race, racePrizePercent)) {
    throw new Error(`Prize Pool (${race.prizePool}) couldn't be greater than ${racePrizePercent}% of fees`);
  }
};

const terrainIds = {
  Dirt: 1,
  Grass: 2,
  Road: 3,
  Rock: 4,
  Sand: 5,
  Snow: 6,
  Track: 7,
};

const mapRaces = (raceData) => {
  const {
    terrain, type, peckingOrder, unlimitPO, ...other
  } = raceData;

  return {
    ...other,
    peckingOrder: peckingOrder.toUpperCase(),
    terrainId: terrainIds[terrain] || terrainIds.Dirt,
    type: type.toLowerCase(),
    unlimitPO: unlimitPO === 'Yes' ? 1 : 0,
  };
};

const mapLanes = (raceRecord) => {
  const lanes = [];
  for (let i = 0; i < raceRecord.maxCapacity; i += 1) {
    lanes.push({
      laneNumber: i + 1, raceId: raceRecord.id,
    });
  }

  return lanes;
};

const initialRacesProd = [
  {
    name: 'Luxembourg 200',
    peckingOrder: 'A',
    terrain: 'Dirt',
    distance: 200,
    maxCapacity: 12,
    location: 'Luxembourg, Luxembourg',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
  {
    name: 'Ica Hike',
    peckingOrder: 'D',
    terrain: 'Grass',
    distance: 200,
    maxCapacity: 12,
    location: 'Chincha Alta, Peru',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
  {
    name: 'Moncarch\'s March',
    peckingOrder: 'S',
    terrain: 'Road',
    distance: 200,
    maxCapacity: 12,
    location: 'Ilesa, Nigeria',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
  {
    name: 'Lefkosia Length',
    peckingOrder: 'B',
    terrain: 'Rock',
    distance: 200,
    maxCapacity: 12,
    location: 'Nicosia, Cyprus',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
  {
    name: 'Capital Trek',
    peckingOrder: 'C',
    terrain: 'Snow',
    distance: 180,
    maxCapacity: 12,
    location: 'Nuuk, Greenland',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
  {
    name: 'Arizona Meet',
    peckingOrder: 'E',
    terrain: 'Track',
    distance: 200,
    maxCapacity: 12,
    location: 'Phoenix, USA',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'No',
  },
];

const initialRacesStaging = [
  {
    name: 'Capiatá Unlimited',
    peckingOrder: 'S',
    terrain: 'Dirt',
    distance: 100,
    maxCapacity: 12,
    location: 'Capiatá, Paraguay',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
  {
    name: 'Romanum Unlimited',
    peckingOrder: 'A',
    terrain: 'Grass',
    distance: 120,
    maxCapacity: 12,
    location: 'Romanum, Micronesia',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
  {
    name: 'Los Angeles Unlimited',
    peckingOrder: 'B',
    terrain: 'Road',
    distance: 140,
    maxCapacity: 12,
    location: 'Los Angeles, USA',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
  {
    name: 'Havana Unlimited',
    peckingOrder: 'C',
    terrain: 'Rock',
    distance: 160,
    maxCapacity: 12,
    location: 'Havana, Cuba',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
  {
    name: 'Praia de Galápos Unlimited',
    peckingOrder: 'D',
    terrain: 'Sand',
    distance: 140,
    maxCapacity: 12,
    location: 'Praia de Galápos, Portugal',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
  {
    name: 'Mogilev Unlimited',
    peckingOrder: 'E',
    terrain: 'Track',
    distance: 140,
    maxCapacity: 12,
    location: 'Mogilev, Belarus',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0,
    prizePool: 0,
    type: 'Automatic',
    group: 6,
    unlimitPO: 'Yes',
  },
];

const isProduction = process.env.NODE_ENV === 'production';
const isStaging = process.env.NODE_ENV === 'staging';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    if (!isProduction && !isStaging) {
      return;
    }

    const initialRaces = isProduction ? initialRacesProd : initialRacesStaging;
    const autoRaces = initialRaces.map(mapRaces);
    for (const race of autoRaces) {
      checkPrizePool(race);
    }

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('races', autoRaces, {
        transaction: t,
      });

      const races = await queryInterface.rawSelect('races', {
        where: {
          name: autoRaces.map((race) => race.name),
          peckingOrder: autoRaces.map((race) => race.peckingOrder),
          location: autoRaces.map((race) => race.location),
          terrainId: autoRaces.map((race) => race.terrainId),
          type: autoRaces.map((race) => race.type),
        },
        order: [['id', 'DESC']],
        limit: autoRaces.length,
        plain: false,
        transaction: t,
      }, []);

      for (const raceRecord of races) {
        const lanes = mapLanes(raceRecord);
        await queryInterface.bulkInsert('lanes', lanes, {
          transaction: t,
        });
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    if (!isProduction && !isStaging) {
      return;
    }

    const initialRaces = isProduction ? initialRacesProd : initialRacesStaging;
    const autoRaces = initialRaces.map(mapRaces);
    await queryInterface.sequelize.transaction(async (t) => {
      const races = await queryInterface.rawSelect('races', {
        where: {
          name: autoRaces.map((race) => race.name),
          peckingOrder: autoRaces.map((race) => race.peckingOrder),
          location: autoRaces.map((race) => race.location),
          terrainId: autoRaces.map((race) => race.terrainId),
          type: autoRaces.map((race) => race.type),
        },
        order: [['id', 'DESC']],
        limit: autoRaces.length,
        plain: false,
        transaction: t,
      }, []);

      const raceIds = races.map((race) => race.id);

      await queryInterface.bulkDelete('lanes', {
        raceId: raceIds,
      }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('races', {
        id: raceIds,
      }, {
        transaction: t,
      });
    });
  },
};
