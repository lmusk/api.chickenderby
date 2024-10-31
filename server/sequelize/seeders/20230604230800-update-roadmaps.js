'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        isNewTab: false,
        timeline: '5TH JUN',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/36_SPORTING_APPAREL.jpg',
      }, { id: 'sporting-apparel' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        isNewTab: true,
        timeline: '2ND JUN',
        imageUrl: null,
      }, { id: 'sporting-apparel' }, {
        transaction: t,
      });
    });
  },
};
