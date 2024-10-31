'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        link: isProduction ? 'https://www.chickenderby.com/fusion' : 'https://dev.chickenderby.com/fusion',
        isNewTab: false,
      }, { id: 'fusions-away' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        link: null,
        isNewTab: true,
      }, { id: 'fusions-away' }, {
        transaction: t,
      });
    });
  },
};
