'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/33_MayAndMutantsDrop.jpg',
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/sports-fans' : 'https://dev.chickenderby.com/tournament/sports-fans',
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },
};
