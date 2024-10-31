'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
      }, { id: 'streaking-chickens' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'happy-birthday',
        order: 44,
        timeline: '11TH JUL',
        title: 'HAPPY BIRTHDAY',
        headline: 'BIRTHDAY BASH',
        summary: 'We\'re 2 years old and celebrating with a bang!',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'streaking-raffle',
        order: 45,
        timeline: '12TH JUL',
        title: 'PRIZE DRAW',
        headline: 'STREAKING RAFFLE',
        summary: 'Join our live stream and see what you\'ve won.',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'bacon-bifocals',
        order: 46,
        timeline: '13TH JUL',
        title: 'GRAB YOUR GEAR',
        headline: 'BACON BIFOCALS',
        summary: 'Streaking Chickens 3 prizes distributed.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 47,
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 48,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
      }, { id: 'streaking-chickens' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps',  {
        id: ['happy-birthday', 'streaking-raffle', 'bacon-bifocals'],
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 44,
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
};
