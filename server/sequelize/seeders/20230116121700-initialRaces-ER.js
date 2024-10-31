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

const initialRaces = [
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'S',
    terrain: 'Dirt',
    distance: 100,
    maxCapacity: 8,
    location: 'Highland, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'S',
    terrain: 'Sand',
    distance: 180,
    maxCapacity: 8,
    location: 'Summertime, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'S',
    terrain: 'Road',
    distance: 140,
    maxCapacity: 8,
    location: 'Downs, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'A',
    terrain: 'Grass',
    distance: 140,
    maxCapacity: 8,
    location: 'Eyeway, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'A',
    terrain: 'Road',
    distance: 120,
    maxCapacity: 8,
    location: 'Golden Top, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'A',
    terrain: 'Rock',
    distance: 200,
    maxCapacity: 8,
    location: 'Alice’s Way, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'B',
    terrain: 'Sand',
    distance: 160,
    maxCapacity: 8,
    location: 'Lucky Lane, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'B',
    terrain: 'Dirt',
    distance: 180,
    maxCapacity: 8,
    location: 'Cinogen Hall, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'B',
    terrain: 'Track',
    distance: 120,
    maxCapacity: 8,
    location: 'Sunshine, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'C',
    terrain: 'Snow',
    distance: 180,
    maxCapacity: 8,
    location: 'Funkguy, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'C',
    terrain: 'Dirt',
    distance: 160,
    maxCapacity: 8,
    location: 'Potato Fields, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'C',
    terrain: 'Rock',
    distance: 100,
    maxCapacity: 8,
    location: 'Eye Land, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'D',
    terrain: 'Grass',
    distance: 200,
    maxCapacity: 8,
    location: 'Herb Garden, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'D',
    terrain: 'Snow',
    distance: 100,
    maxCapacity: 8,
    location: 'Opti Cape, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
  {
    name: 'Emergency Response 🚑',
    peckingOrder: 'D',
    terrain: 'Track',
    distance: 160,
    maxCapacity: 8,
    location: 'Yerba, Lycidamide',
    minimumStartDelay: 3,
    startTime: 30,
    fee: 0.0004,
    prizePool: 0.00288,
    type: 'Automatic',
    group: 11,
    unlimitPO: 'No',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const autoRaces = initialRaces.map(mapRaces);
    for (const race of autoRaces) {
      checkPrizePool(race);
    }

    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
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
    const autoRaces = initialRaces.map(mapRaces);

    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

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
