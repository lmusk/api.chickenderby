'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        link: 'https://bitlovin.gitbook.io/chicken-derby-whitepaper/fusion',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/10_New_Notes_Leaked.jpeg',
      }, { id: 'more-secrets' }, {
        transaction: t,
      });
      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '20th Mar',
        isLocked: false,
        link: 'https://discord.com/events/846537412058021888/1087443962379370616',
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/18_-_March_AMA.jpeg',
      }, { id: 'ask-us-anything' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        link: null,
        imageUrl: null,
      }, { id: 'more-secrets' }, {
        transaction: t,
      });
      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '21th Mar',
        isLocked: true,
        link: null,
        imageUrl: null,
      }, { id: 'ask-us-anything' }, {
        transaction: t,
      });
    });
  },
};
