'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '1st Mar',
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/8_Test_Subjects_Announced.jpeg',
      order: 1000,
      isLocked: false,
    }, { id: 'betas-get-ready' });

    await queryInterface.bulkUpdate('roadMaps', {
      order: 7,
    }, { id: 'on-your-marks' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '2nd Mar',
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/5_100k_tournamnet_livestream.jpeg',
      order: 6,
      isLocked: false,
    }, { id: '100k-tournament-livestream' });

    await queryInterface.bulkUpdate('roadMaps', {
      order: 5,
    }, { id: 'betas-get-ready' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '1st Mar',
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/4_Early_March_Season.jpeg',
    }, { id: 'new-season-march-1' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '3rd Mar',
    }, { id: 'on-your-marks' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '16th Mar',
    }, { id: 'new-season-march-2' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '18th Mar',
    }, { id: 'challengers-ready' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '1st March',
      imageUrl: null,
      order: 1000,
      isLocked: true,
    }, { id: 'betas-get-ready' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '2nd March',
      imageUrl: null,
      order: 5,
      isLocked: true,
    }, { id: '100k-tournament-livestream' });

    await queryInterface.bulkUpdate('roadMaps', {
      order: 6,
    }, { id: 'on-your-marks' });

    await queryInterface.bulkUpdate('roadMaps', {
      order: 7,
    }, { id: 'betas-get-ready' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '1st March',
      imageUrl: null,
    }, { id: 'new-season-march-1' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '3rd March',
    }, { id: 'on-your-marks' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '16th March',
    }, { id: 'new-season-march-2' });

    await queryInterface.bulkUpdate('roadMaps', {
      timeline: '18th March',
    }, { id: 'challengers-ready' });
  },
};
