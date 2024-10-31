'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'summer-party-wearables',
        order: 42,
        timeline: '30TH JUN',
        title: 'GRAB YOUR GEAR',
        headline: 'SUMMER THREADS',
        summary: 'Summer Party wearables distributed.',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'streaking-chickens',
        order: 43,
        timeline: '2ND JUL',
        title: 'STREAK WEEK',
        headline: 'STREAKING CHICKENS',
        summary: 'Can you keep your streak?',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 44,
        timeline: 'JULY',
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 45,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('roadMaps',  {
        id: 'summer-party-wearables',
      }, { transaction: t });

      await queryInterface.bulkDelete('roadMaps',  {
        id: 'streaking-chickens',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 42,
        timeline: 'JUNE',
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 43,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
