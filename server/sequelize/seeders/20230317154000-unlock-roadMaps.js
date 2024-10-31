'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order + 1 WHERE roadMaps.order BETWEEN 12 AND 16', {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/17_March_Tournament_Begins.jpeg',
        order: 12,
        timeline: '18th Mar',
        title: 'FLOCKS READY',
        headline: 'CHEERLEADER CHARGE BEGINS',
        summary: 'Represent your Flock in our first Team Tournament!',
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/flocks-cheerleader-charge' : 'https://dev.chickenderby.com/tournament/flocks-cheerleader-charge',
      }, { id: 'challengers-ready' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '20th Mar',
      }, { id: 'more-secrets' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.sequelize.query('UPDATE roadMaps SET roadMaps.order = roadMaps.order - 1 WHERE roadMaps.order BETWEEN 13 AND 17', {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/17_March_Tournament_Begins.jpeg',
        order: 17,
        timeline: '18th Mar',
        title: 'Challengers Ready',
        headline: 'March Challenge Tournament Begins',
        summary: 'Challenge yourselves in this new tournament format.',
        isLocked: true,
        isNewTab: true,
        link: null,
      }, { id: 'challengers-ready' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: 'TBA',
      }, { id: 'more-secrets' }, {
        transaction: t,
      });
    });
  },
};
