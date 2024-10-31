const csvToJson = require('convert-csv-to-json');
const path = require('path');
const fs = require('fs');

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const inputFilePath = path.resolve(__dirname, '../baseData/chicken-pecking-orders.csv');
    if (!fs.existsSync(inputFilePath)) {
      throw new Error('Please get the csv file for chicken seeders');
    }

    const json = csvToJson.fieldDelimiter(',').getJsonFromCsv(inputFilePath);
    // convert "" to null
    const chickens = JSON.parse(
      JSON.stringify(
        json,
        (key, value) => (value === '' ? null : value),
        2,
      ),
    );

    for (const chicken of chickens) {
      const {
        TokenID: id,
        MinimumPeckingOrder: minimumPeckingOrder,
      } = chicken;

      await queryInterface.bulkUpdate('chickens', {
        minimumPeckingOrder,
      }, { id });
    }
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    // Not needed to revert
  },
};
