'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      link: 'https://twitter.com/bitlovincom/status/1630944384702095361',
    }, { id: '100k-tournament-livestream' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      link: null,
    }, { id: '100k-tournament-livestream' });
  },
};
