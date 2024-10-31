'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        headline: '$BAWK presale',
        summary: 'Get in on the groundfloor',
        order: 9,
      }, { id: 'bawk-presale' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: '$BAWK races',
        summary: 'Multiple formats and tournaments',
        order: 10,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'Chicken Derby Worlds',
        summary: 'Become a land owner',
        order: 11,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'Further growth',
        summary: 'Scale our organic growth and marketing efforts',
        order: 12,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'Exchange listing',
        summary: 'Claim your tokens, and exchange on-chain',
        order: 13,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Own a piece of the racetracks',
        order: 14,
      }, { id: 'stadiums' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Breed the strongest offspring',
        order: 15,
      }, { id: 'breeding' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'New games',
        summary: 'More fun, and excitement',
        order: 16,
      }, { id: 'new-games' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'We are not going anywhere',
        order: 17,
      }, { id: 'journey-continues' }, {
        transaction: t,
      });

    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        headline: '#BAWK Races',
        summary: null,
        order: 9,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: '#BAWK presale',
        summary: null,
        order: 10,
      }, { id: 'bawk-presale' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'Scale Marketing',
        summary: null,
        order: 11,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'DEX listing',
        summary: null,
        order: 12,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: null,
        order: 13,
      }, { id: 'stadiums' }, {
        transaction: t,
      });


      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'Land',
        summary: null,
        order: 14,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: null,
        order: 15,
      }, { id: 'breeding' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        headline: 'New Games',
        summary: null,
        order: 16,
      }, { id: 'new-games' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: null,
        order: 17,
      }, { id: 'journey-continues' }, {
        transaction: t,
      });
    });
  },
};
