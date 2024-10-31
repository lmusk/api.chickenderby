'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'early-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 17,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });


      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        isNewTab: false,
        link: isProduction ? 'https://www.chickenderby.com/tournament/reggaebow' : 'https://dev.chickenderby.com/tournament/reggaebow',
      }, { id: 'reggaebow' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 17,
      }, { id: 'early-april-season' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'council-submissions' }, {
        transaction: t,
      });


      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        isNewTab: true,
        link: false,
      }, { id: 'reggaebow' }, {
        transaction: t,
      });
    });
  },
};
