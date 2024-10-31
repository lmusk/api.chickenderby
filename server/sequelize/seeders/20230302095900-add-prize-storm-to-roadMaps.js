'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order + 1 WHERE roadMaps.order BETWEEN 7 AND 9999');
    await queryInterface.bulkInsert('roadMaps', [{
      id: 'prize-storm',
      order: 7,
      link: null,
      timeline: '2nd Mar',
      title: 'Prize Storm',
      headline: 'Medals, Wearables and WETH',
      summary: 'Prizes from 100k Tournament, Season 5 and CHICK and BETA Medals have been sent out.',
      isLocked: false,
      isDisabled: false,
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/7_prize_storm_360.jpeg',
      isNewTab: true,
    }], { log: console.log });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roadMaps', { id: 'prize-storm' });
    await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order - 1 WHERE roadMaps.order BETWEEN 8 AND 9999');
  },
};
