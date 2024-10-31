'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 24,
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 25,
        timeline: '16th Apr',
      }, { id: 'charlies-challenges' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 26,
      }, { id: 'reggae-prizes-dropped' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 27,
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 28,
        timeline: '21th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 29,
        timeline: '24th Apr',
      }, { id: 'council-results' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 25,
      }, { id: 'late-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 28,
        timeline: '18th Apr',
      }, { id: 'charlies-challenges' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 27,
      }, { id: 'reggae-prizes-dropped' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 29,
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 24,
        timeline: '13th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 26,
        timeline: '16th Apr',
      }, { id: 'council-results' }, {
        transaction: t,
      });
    });
  },
};
