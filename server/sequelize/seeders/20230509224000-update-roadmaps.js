'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        id: 'pecking-orders-v4',
        timeline: 'MAY',
        title: 'POPPING OFF',
        headline: 'PECKING ORDERS V4',
        summary: 'New PO ranking system goes live.',
      }, { id: 'late-may-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Final season and mutant wearables airdrop.',
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        id: 'late-may-season',
        timeline: '15TH MAY',
        title: 'NEW SEASON',
        headline: 'LATE MAY SEASON',
        summary: 'Season 11 is ready for you.',
      }, { id: 'pecking-orders-v4' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Much merch might emerge.',
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });
    });
  },
};
