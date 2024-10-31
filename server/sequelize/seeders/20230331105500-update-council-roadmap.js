'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '1st Apr',
        order: 16,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '29th Mar',
        order: 15,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });
    });
  },
};
