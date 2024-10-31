'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('chickens', {
      poPoints: 20,
    }, {});
  },

  async down (queryInterface, Sequelize) {
    // no way to revert
  },
};
