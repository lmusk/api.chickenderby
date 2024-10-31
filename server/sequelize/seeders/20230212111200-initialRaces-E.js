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
    name: 'York Historic',
    peckingOrder: 'E',
    terrain: 'Grass',
    distance: 200,
    maxCapacity: 12,
    location: 'York, United Kingdom',
    minimumStartDelay: 3,
    startTime: 3600,
    fee: 0.05,
    prizePool: 0.54,
    type: 'Automatic',
    group: 1,
    unlimitPO: 'No',
  },
  {
    name: "Chairman's Wash",
    peckingOrder: 'E',
    terrain: 'Road',
    distance: 180,
    maxCapacity: 12,
    location: 'Granada, Nicaragua',
    minimumStartDelay: 3,
    startTime: 600,
    fee: 0.01,
    prizePool: 0.108,
    type: 'Automatic',
    group: 2,
    unlimitPO: 'No',
  },
  {
    name: 'Canal Caper',
    peckingOrder: 'E',
    terrain: 'Snow',
    distance: 160,
    maxCapacity: 12,
    location: 'Ljubljana, Slovenia',
    minimumStartDelay: 3,
    startTime: 600,
    fee: 0.02,
    prizePool: 0.216,
    type: 'Automatic',
    group: 2,
    unlimitPO: 'No',
  },
  {
    name: 'Mud Municipal',
    peckingOrder: 'E',
    terrain: 'Dirt',
    distance: 120,
    maxCapacity: 12,
    location: 'Córdoba, Argentina',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.005,
    prizePool: 0.054,
    type: 'Automatic',
    group: 3,
    unlimitPO: 'No',
  },
  {
    name: 'Southern Summit',
    peckingOrder: 'E',
    terrain: 'Track',
    distance: 140,
    maxCapacity: 12,
    location: 'Seoul, South Korea',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.005,
    prizePool: 0.054,
    type: 'Automatic',
    group: 3,
    unlimitPO: 'No',
  },
  {
    name: 'Island Race',
    peckingOrder: 'E',
    terrain: 'Sand',
    distance: 180,
    maxCapacity: 12,
    location: 'Floating City, Bahrain',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.002,
    prizePool: 0.0216,
    type: 'Automatic',
    group: 4,
    unlimitPO: 'No',
  },
  {
    name: 'Aubari Climb',
    peckingOrder: 'E',
    terrain: 'Rock',
    distance: 100,
    maxCapacity: 12,
    location: 'Ainaro, Timor-Leste',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.003,
    prizePool: 0.0324,
    type: 'Automatic',
    group: 4,
    unlimitPO: 'No',
  },
  {
    name: 'Bhopal Local',
    peckingOrder: 'E',
    terrain: 'Grass',
    distance: 140,
    maxCapacity: 12,
    location: 'Bhopal, India',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.001,
    prizePool: 0.0108,
    type: 'Automatic',
    group: 4,
    unlimitPO: 'No',
  },
  {
    name: 'Medieval Mud',
    peckingOrder: 'E',
    terrain: 'Dirt',
    distance: 120,
    maxCapacity: 12,
    location: 'Lucerne, Switzerland',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.0003,
    prizePool: 0.00324,
    type: 'Automatic',
    group: 5,
    unlimitPO: 'No',
  },
  {
    name: 'Mexico City Meet',
    peckingOrder: 'E',
    terrain: 'Road',
    distance: 140,
    maxCapacity: 12,
    location: 'Mexico City, Mexico',
    minimumStartDelay: 3,
    startTime: 60,
    fee: 0.0005,
    prizePool: 0.0054,
    type: 'Automatic',
    group: 5,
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
