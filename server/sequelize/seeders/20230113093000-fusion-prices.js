/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1zUzAP_BSCM1-G6k88lPL5sYyrcLoeiGfqjuu550T2JY/edit#gid=305312638

const fusionPrices = require('../baseData/fusionPrices.json');

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('fusionPrices', fusionPrices);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('fusionPrices', {});
  },
};
