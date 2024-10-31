'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/37_HAWKU_INTEGRATION.jpeg',
        link: 'https://www.hawku.com/c/chicken-derby/cd-chicken?selected_mode=grid&selected_tab=listings',
      }, { id: 'hawku-integration' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'summer-tournament',
        order: 41,
        timeline: '13TH JUN',
        title: 'PARTY TIME',
        headline: 'SUMMER TOURNAMENT',
        summary: 'Party and score in Summer Tournament.',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/38_SUMMERTOURNAMENT.jpeg',
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/summer-party' : 'https://dev.chickenderby.com/tournament/summer-party',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 42,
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

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
        link: null,
      }, { id: 'hawku-integration' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps',  {
        id: 'summer-tournament',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 41,
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 42,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
