const NP = require('number-precision');
const csvToJson = require('convert-csv-to-json');
const path = require('path');
const fs = require('fs');

const isPrizePoolFine = (race, racePrizePercent = 80) => {
  const { fee, prizePool, maxCapacity } = race;
  if (!fee) {
    return true;
  }

  const maxPrizePool = NP.strip(fee * maxCapacity * racePrizePercent / 100);
  return prizePool <= maxPrizePool;
};

const checkPrizePool = (race, racePrizePercent = 80) => {
  if (!isPrizePoolFine(race, racePrizePercent)) {
    console.log('race', race);
    throw new Error(`Prize Pool (${race.prizePool}) couldn't be greater than ${racePrizePercent}% of fees`);
  }
};

const isProduction = process.env.NODE_ENV === 'production';
const jewelsContractAddress = process.env.JEWEL_CONTRACT_ADDRESS || '0xACde0153a05be20eEe9c2771EFcf4918E367f25c';
const wethContractAddress = '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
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

    const companyIds = {
      'AVIAN RACING': 1,
      'BLUE ROOSTER': 2,
      'FOWL INNOVATIONS': 3,
      'BeakBets Limited': 4,
      'GoldenNest & Co': 5,
    };

    const mapRaces = (raceData) => {
      const {
        distance, maxCapacity, minimumStartDelay, startTime, fee, group, prizePool, terrain, type, peckingOrder, unlimitPO, coinType, company, ...other
      } = raceData;

      return {
        ...other,
        peckingOrder: peckingOrder.toUpperCase(),
        terrainId: terrainIds[terrain] || terrainIds.Dirt,
        distance: Number(distance),
        maxCapacity: Number(maxCapacity),
        minimumStartDelay: Number(minimumStartDelay),
        startTime: Number(startTime),
        fee: Number(fee),
        prizePool: Number(prizePool),
        type: type.toLowerCase(),
        group: Number(group),
        unlimitPO: unlimitPO === 'Yes' ? 1 : 0,
        bawkStakingCompanyId: companyIds[company] || companyIds['AVIAN RACING'],
        coinContract: coinType === 'WETH' ? wethContractAddress: jewelsContractAddress,
      };
    };

    const inputFilePath = path.resolve(__dirname, '../baseData/autoRacePoolProduction.csv');
    if (!fs.existsSync(inputFilePath)) {
      throw new Error('Please get the csv file for the production auto race pools');
    }

    const json = csvToJson.supportQuotedField(true).fieldDelimiter(',').getJsonFromCsv(inputFilePath);
    // convert "" to null
    const inputs = JSON.parse(
      JSON.stringify(
        json,
        (key, value) => (value === '' ? null : value),
        2,
      ),
    );

    const autoRacePools = inputs.map(mapRaces);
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
    if (!isProduction) {
      return;
    }

    await queryInterface.bulkDelete('autoRacePools');
  },
};
