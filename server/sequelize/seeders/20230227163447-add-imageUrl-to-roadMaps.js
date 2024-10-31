'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/1_Dr_Droobs_Lab_Raided.jpeg',
    }, { id: 'infiltration' });

    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/2_Fusion_Secrets_Released.jpeg',
    }, { id: 'read-the-secrets' });

    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/3_Recruiting_Test_Subjects.jpeg',
      link: 'https://twitter.com/bitlovincom/status/1630229439811403777',
      isLocked: false,
      timeline: '27th Feb',
    }, { id: 'register-now' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: null,
    }, { id: 'infiltration' });

    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: null,
    }, { id: 'read-the-secrets' });

    await queryInterface.bulkUpdate('roadMaps', {
      imageUrl: null,
      link: null,
      isLocked: true,
      timeline: 'TBA',
    }, { id: 'register-now' });
  },
};
