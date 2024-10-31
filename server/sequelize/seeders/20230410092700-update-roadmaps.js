'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
        timeline: '10th Apr',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/13_Fusion_Serum_Mint_Announced.jpeg',
        link: 'https://twitter.com/bitlovincom/status/1645391382608052224',
        isLocked: false,
      }, { id: 'fusion-serum-mint-date' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
        timeline: '12th Apr',
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
        timeline: '12th Apr',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 24,
        timeline: '13th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 25,
        timeline: '16th Apr',
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 26,
        timeline: '16th Apr',
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'reggae-prizes-dropped',
        order: 27,
        timeline: '17th Apr',
        title: 'GRAB YOUR GEAR',
        headline: 'Reggae Prizes Dropped',
        summary: 'Get your sweet threads.',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'charlies-challenges',
        order: 28,
        timeline: '18th Apr',
        title: 'NEW TOURNAMENT',
        headline: 'Charlie\'s Challenges',
        summary: 'Step to it in this new tournament.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 29,
        timeline: '19th Apr',
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 30,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 24,
        timeline: 'April',
        imageUrl: null,
        link: null,
        isLocked: true,
      }, { id: 'fusion-serum-mint-date' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 25,
        timeline: 'April',
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 26,
        timeline: 'April',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
        timeline: '12th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
        timeline: '16th Apr',
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
        timeline: '14th Apr',
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'reggae-prizes-dropped',
      }, { transaction: t });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'charlies-challenges',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 27,
        timeline: 'TBA',
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 28,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
