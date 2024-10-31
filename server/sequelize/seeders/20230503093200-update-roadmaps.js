'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 30,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/31_Season10Launch.jpeg',
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/season/10' : 'https://dev.chickenderby.com/season/10',
      }, { id: 'early-may-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 31,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/30_CCRaffle.jpeg',
      }, { id: 'charlies-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 32,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/29_CCWearablesDeployed.jpeg',
      }, { id: 's9-cc-wearables' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 33,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/28_FusionFest.jpeg',
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/fusion-fest' : 'https://dev.chickenderby.com/tournament/fusion-fest',
      }, { id: 'fusion-fest' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 34,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/27_TrophyDrop.jpeg',
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 31,
        isLocked: true,
        imageUrl: null,
        isNewTab: true,
        link: null,
      }, { id: 'early-may-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 32,
        isLocked: true,
        imageUrl: null,
      }, { id: 'charlies-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 33,
        isLocked: true,
        imageUrl: null,
      }, { id: 's9-cc-wearables' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 34,
        isLocked: true,
        imageUrl: null,
        isNewTab: true,
        link: null,
      }, { id: 'fusion-fest' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 30,
        imageUrl: null,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
