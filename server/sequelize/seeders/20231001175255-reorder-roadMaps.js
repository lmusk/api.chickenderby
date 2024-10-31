'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'stadiums' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 11,
      }, { id: 'breeding' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 13,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'new-games' }, {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 11,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 13,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'stadiums' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'breeding' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'new-games' }, {
        transaction: t,
      });
    });
  },
};
