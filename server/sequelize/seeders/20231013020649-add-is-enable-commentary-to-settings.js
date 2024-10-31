'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('settings', [{
      name: 'is-enable-commentary',
      value: 'false',
      message: null,
    }]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('settings', {
      name: 'is-enable-commentary',
    });
  },
};
