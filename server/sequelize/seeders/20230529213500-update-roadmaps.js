'use strict';

const roadMaps = [{
  id: 'home-run-hitters2',
  order: 38,
  timeline: '1ST JUN',
  title: 'PLAY BALL',
  headline: 'HOME RUN HITTERS 2',
  summary: 'Step up and hit a home run.',
}, {
  id: 'sporting-apparel',
  order: 39,
  timeline: '2ND JUN',
  title: 'GRAB YOUR GEAR',
  headline: 'SPORTING APPAREL',
  summary: 'Team Tournament prizes begin distribution.',
}, {
  id: 'hawku-integration',
  order: 40,
  timeline: 'JUNE',
  title: 'NEW MARKET',
  headline: 'HAWKU INTEGRATION',
  summary: 'Track and trade chickens at hawku.com.',
}, {
  id: 'race-timers',
  order: 41,
  timeline: 'JUNE',
  title: 'TIMES UP',
  headline: 'RACE TIMERS',
  summary: 'Churn those races with our new race timers.',
}];

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('roadMaps', roadMaps, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 42,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('roadMaps', { id: roadMaps.map((record) => record.id) }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 38,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
