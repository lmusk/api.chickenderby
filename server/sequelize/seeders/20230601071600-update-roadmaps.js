'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      const isProduction = process.env.NODE_ENV === 'production';

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/home-run-hitters-2' : 'https://dev.chickenderby.com/tournament/home-run-hitters-2',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/35_PLAY_BALL.jpeg',
      }, { id: 'home-run-hitters2' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        isNewTab: true,
        link: null,
        imageUrl: null,
      }, { id: 'home-run-hitters2' }, {
        transaction: t,
      });
    });
  },
};
