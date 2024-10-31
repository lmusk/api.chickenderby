'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: false,
      isNewTab: false,
      link: isProduction ? 'https://www.chickenderby.com/tournament/chickenderby-80s-marathon' : 'https://dev.chickenderby.com/tournament/chickenderby-80s-marathon',
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/6_marathon_begins.jpeg',
    }, { id: 'on-your-marks' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: true,
      isNewTab: true,
      link: null,
      imageUrl: null,
    }, { id: 'on-your-marks' });
  },
};
