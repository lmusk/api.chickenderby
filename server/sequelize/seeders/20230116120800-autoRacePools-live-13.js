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

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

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

    // eslint-disable-next-line global-require
    const basePools = require('../baseData/autoRacePoolProduction.json');
    const autoRacePools = basePools.map(mapRaces);
    for (const race of autoRacePools) {
      checkPrizePool(race);
    }

    await queryInterface.sequelize.transaction(async (t) => {
      // truncate the original pool
      await queryInterface.bulkDelete('autoRacePools', {}, { transaction: t });
      await queryInterface.bulkInsert('autoRacePools', autoRacePools, { transaction: t });
    });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

    await queryInterface.bulkDelete('autoRacePools');
  },
};
