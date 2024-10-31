'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
        timeline: '11th Apr',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
      }, { id: 'go-mint' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
        timeline: '12th Apr',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
      }, { id: 'go-mint' }, {
        transaction: t,
      });
    });
  },
};
