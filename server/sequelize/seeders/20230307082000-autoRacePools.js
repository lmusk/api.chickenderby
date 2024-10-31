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

const isProduction = process.env.NODE_ENV === 'production';
const isStaging = process.env.NODE_ENV === 'staging';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    if (!isProduction && !isStaging) {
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
    const basePools = isProduction ? require('../baseData/autoRacePoolProduction.json') : require('../baseData/autoRacePoolStaging.json');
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
    if (!isProduction && !isStaging) {
      return;
    }

    await queryInterface.bulkDelete('autoRacePools');
  },
};
