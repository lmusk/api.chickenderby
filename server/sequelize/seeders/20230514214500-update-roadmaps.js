'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 38,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 34,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/32_FusionFestRaffle.jpg',
      }, { id: 'fusion-fest-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 35,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/34_DynamicPeckingOrders.png',
      }, { id: 'pecking-orders-v4' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 36,
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 37,
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 34,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 35,
        isLocked: true,
        imageUrl: null,
      }, { id: 'fusion-fest-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 36,
        isLocked: true,
        imageUrl: null,
      }, { id: 'pecking-orders-v4' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 37,
      }, { id: 'may-mutants-drop' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 38,
      }, { id: 'team-tournament-2' }, {
        transaction: t,
      });
    });
  },
};
