'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('settings', [{
      name: 'chicken-staking-enabled',
      value: 'false',
      message: null,
    }]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('settings', {
      name: 'chicken-staking-enabled',
    });
  },
};
