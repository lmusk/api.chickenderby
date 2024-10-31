'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order + 1 WHERE roadMaps.order BETWEEN 16 AND 9999', {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/16_late_march_season.jpeg',
        order: 10,
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/season/7' : 'https://dev.chickenderby.com/season/7',
      }, { id: 'new-season-march-2' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '16th Mar',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/14_marathon_prizes_airdropped.jpeg',
        order: 11,
        isLocked: false,
      }, { id: 'grab-your-gear-march' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'more-secrets' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'ask-us-anything',
        order: 13,
        timeline: '21st Mar',
        title: 'Ask Us Anything',
        headline: 'March Developer AMA',
        summary: 'Apex and Deleculum will be streaming live, answering your questions.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'go-mint' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order - 1 WHERE roadMaps.order BETWEEN 17 AND 9999', {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/16_late_march_season.jpeg',
        order: 15,
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'new-season-march-2' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: 'Mid March',
        imageUrl: null,
        order: 13,
        isLocked: true,
      }, { id: 'grab-your-gear-march' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'more-secrets' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'ask-us-anything',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 11,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'go-mint' }, {
        transaction: t,
      });
    });
  },
};
