'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Own a farm and be a good neighbor!',
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'We are just getting warmed up. Chicken Derby is here to stay',
      }, { id: 'journey-continues' }, {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'Become a land owner',
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        summary: 'We are not going anywhere',
      }, { id: 'journey-continues' }, {
        transaction: t,
      });
    });
  },
};
