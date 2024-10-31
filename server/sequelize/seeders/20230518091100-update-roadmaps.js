'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/34_TeamTournamentTwo.png',
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        imageUrl: null,
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },
};
