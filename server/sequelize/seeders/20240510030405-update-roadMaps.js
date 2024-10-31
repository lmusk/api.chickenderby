'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 1,
      }, { id: 'private-marketplace' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 1,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'stadiums',
      }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 1,
      }, { id: 'new-games' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d1kai45begfsqo.cloudfront.net/roadmaps/TravisTom.png',
      }, { id: 'commentary' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: null,
        order: 999,
      }, { id: 'journey-continues' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [
        {
          id: 'racing-companies',
          order: 11,
          title: '',
          headline: 'Chicken Racing Companies (CRC)',
          summary: null,
          isLocked: false,
        },
      ], { transaction: t });

      await queryInterface.bulkInsert('roadMaps', [
        {
          id: 'marketplace',
          order: 14,
          title: '',
          headline: 'Marketplace',
          summary: null,
          isLocked: true,
        },
      ], { transaction: t });

      await queryInterface.bulkInsert('roadMaps', [
        {
          id: 'juiced-races',
          order: 15,
          title: '',
          headline: 'Juiced Races',
          summary: 'Earn more Jewels from races',
          isLocked: true,
        },
      ], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 17,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 18,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 0,
      }, { id: 'private-marketplace' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 0,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [
        {
          id: 'stadiums',
          order: 11,
          title: '',
          headline: 'Stadiums',
          summary: 'Own a piece of the racetracks',
          isLocked: true,
        },
      ], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        isDisabled: 0,
      }, { id: 'new-games' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
      }, { id: 'commentary' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'We are just getting warmed up. Chicken Derby is here to stay',
        order: 19,
      }, { id: 'journey-continues' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'racing-companies',
      }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'racing-marketplace',
      }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'juiced-races',
      }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 13,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });
    });
  },
};
