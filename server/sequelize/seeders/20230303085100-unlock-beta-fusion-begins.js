'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: false,
      timeline: '3rd Mar',
    }, { id: 'first-fusions' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: true,
      timeline: 'TBA',
    }, { id: 'first-fusions' });
  },
};
