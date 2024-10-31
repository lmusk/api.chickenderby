'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('roadMaps', { id: 'grab-your-gear-april' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
        timeline: '29th Mar',
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'early-april-season',
        order: 17,
        timeline: '1st Apr',
        title: 'New Season',
        headline: 'Early April Season',
        summary: 'It\'s Season 8 mate.',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'flock-prizes-dropped',
        order: 18,
        timeline: '3rd Apr',
        title: 'Grab your gear',
        headline: 'Flock prizes dropped',
        summary: 'Cheerleader and season 7 prizes comin\' at ya.',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'reggaebow',
        order: 19,
        timeline: '4th Apr',
        title: 'New Event',
        headline: 'Reggaebow',
        summary: 'Get ready mon.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 20,
        timeline: '12th Apr',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
        timeline: '14th Apr',
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'late-april-season',
        order: 22,
        timeline: '16th Apr',
        title: 'New Season',
        headline: 'Late April Season',
        summary: 'Season 9 will be sublime.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
        timeline: 'April',
        headline: 'Fusion Serum Mint Details',
        summary: 'Learn the details of the Fusion Serum Mint.',
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'fusion-serum-mint-date',
        order: 24,
        timeline: 'April',
        title: 'Mark the date',
        headline: 'Fusion Serum Mint Date',
        summary: 'Learn when you\'ll be able to Mint your Fusion Serum.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 25,
        timeline: 'April',
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 26,
        timeline: 'April',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 27,
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps', [{
        id: 'decoration-drop',
        order: 28,
        timeline: 'TBA',
        title: 'Decoration Drop',
        headline: 'Statues And Trophies Abound',
        summary: 'Land decoration prizes distributed.',
      }], { transaction: t });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('roadMaps', [{
        id: 'grab-your-gear-april',
        order: 18,
        timeline: 'Early April',
        title: 'Grab Your Gear',
        headline: 'March Challenge Prizes Airdropped',
        summary: 'Dress your chickens in their new wearables.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 19,
        timeline: 'TBA',
      }, { id: 'council-submissions' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'fs-airdrop' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'early-april-season',
      }, { transaction: t });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'flock-prizes-dropped',
      }, { transaction: t });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'reggaebow',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 21,
        timeline: 'TBA',
      }, { id: 'council-election' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 22,
        timeline: 'TBA',
      }, { id: 'council-results' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'late-april-season',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
        timeline: 'TBA',
        headline: 'Fusion Serum Mint Announced',
        summary: 'Learn the details of the Fusion Serum Sale.',
      }, { id: 'prepare-yourself' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'fusion-serum-mint-date',
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 17,
        timeline: 'TBA',
      }, { id: 'go-mint' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 18,
        timeline: 'TBA',
      }, { id: 'fusions-away' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 23,
      }, { id: 'bird-descendants' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps', {
        id: 'decoration-drop',
      }, { transaction: t });
    });
  },
};
