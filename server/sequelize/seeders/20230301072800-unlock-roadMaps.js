'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: false,
      isNewTab: false,
      link: isProduction ? 'https://www.chickenderby.com/season/6' : 'https://dev.chickenderby.com/season/6',
    }, { id: 'new-season-march-1' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('roadMaps', {
      isLocked: true,
      isNewTab: true,
      link: null,
    }, { id: 'new-season-march-1' });
  },
};
