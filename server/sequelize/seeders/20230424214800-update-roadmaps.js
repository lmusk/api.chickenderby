'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/21_Council_Election.jpg',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/19_-_Be_Part_Of_The_CD_Council.jpeg',
      }, { id: 'council-results' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
      }, { id: 'council-results' }, {
        transaction: t,
      });
    });
  },
};
