const csvToJson = require('convert-csv-to-json');
const path = require('path');
const fs = require('fs');

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const inputFilePath = path.resolve(__dirname, '../baseData/lands.csv');
    if (!fs.existsSync(inputFilePath)) {
      throw new Error('Please get the csv file for land seeders');
    }

    const json = csvToJson.fieldDelimiter(',').getJsonFromCsv(inputFilePath);
    // convert "" to null
    const lands = JSON.parse(
      JSON.stringify(
        json.map((item) => item),
        (key, value) => (value === '' ? null : value),
        2,
      ),
    ).map((item) => ({
      id: Number(item.id),
      territory: item.territory,
      borough: item.borough,
      farmingPlots: Number(item.farmingPlots),
      building: item.building,
      feature: item.feature,
      image: item.image,
      positionX: Number(item.positionX),
      positionY: Number(item.positionY),
    }));

    const limit = 1000;
    await queryInterface.sequelize.transaction(async (t) => {
      for (let i = 0; i < lands.length; i += limit) {
        await queryInterface.bulkInsert('lands', lands.slice(i, i + limit), { transaction: t });
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('lands');
  },
};
