'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/39_SummerWearablesDrop.jpg',
      }, { id: 'summer-party-wearables' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/40_StreakingChickens3.jpg',
      }, { id: 'streaking-chickens' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
      }, { id: 'summer-party-wearables' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
      }, { id: 'streaking-chickens' }, {
        transaction: t,
      });
    });
  },
};
