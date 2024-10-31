'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('settings', [{
      name: 'race-time-duration-minutes',
      value: '2880',
      message: null,
    }]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('settings', {
      name: 'race-time-duration-minutes',
    });
  },
};
