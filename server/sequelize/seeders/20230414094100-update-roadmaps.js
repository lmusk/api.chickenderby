'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/Fusion_Lab_Open.jpeg',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/15_Mint_Your_Fusion_Serum.jpeg',
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/25_LateAprilSeason.jpeg',
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/season/9' : 'https://dev.chickenderby.com/season/9',
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/24_-_Charlies_Challenges.jpeg',
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/charlies-challenges' : 'https://dev.chickenderby.com/tournament/charlies-challenges',
      }, { id: 'charlies-challenges' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'charlies-challenges' }, {
        transaction: t,
      });
    });
  },
};
