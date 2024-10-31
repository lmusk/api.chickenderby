'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/12_Fusion_Serum_Airdropped.jpeg',
        isLocked: false,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/19_-_Be_Part_Of_The_CD_Council.jpeg',
        isLocked: false,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/EarlyAprilSeason.png',
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/season/8' : 'https://dev.chickenderby.com/season/8',
      }, { id: 'early-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/20_Grab_Your_Gear.jpeg',
        isLocked: false,
      }, { id: 'flock-prizes-dropped' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'early-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
      }, { id: 'flock-prizes-dropped' }, {
        transaction: t,
      });
    });
  },
};
