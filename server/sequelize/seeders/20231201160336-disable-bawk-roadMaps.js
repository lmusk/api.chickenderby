'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 1,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 1,
      }, { id: 'bawk-presale' }, {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 0,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 0,
      }, { id: 'bawk-presale' }, {
        transaction: t,
      });
    });
  },
};
