'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });
    });
  },
};
