'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/26_RaggaePrizesDropped.jpg',
      }, { id: 'reggae-prizes-dropped' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/23_Bird_Descedents.jpg',
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '21st Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
      }, { id: 'reggae-prizes-dropped' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        timeline: '21th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });
    });
  },
};
