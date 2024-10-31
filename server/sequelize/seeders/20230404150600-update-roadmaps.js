'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 20,
        link: 'https://twitter.com/bitlovincom/status/1643238126385602561?t=axn9mwbMOeD0UrQ0qiEgCw',
        isLocked: false,
        timeline: '4th Apr',
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 20,
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
        link: null,
        isLocked: true,
        timeline: 'April',
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });
    });
  },
};
