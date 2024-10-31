'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/43_2ndBirthdayBash.jpeg',
        link: isProduction ? 'https://www.chickenderby.com/tournament/birthday-bash-2' : 'https://dev.chickenderby.com/tournament/birthday-bash-2',
        isNewTab: false,
      }, { id: 'happy-birthday' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        isLocked: true,
        imageUrl: null,
        link: null,
        isNewTab: true,
      }, { id: 'happy-birthday' }, {
        transaction: t,
      });
    });
  },
};
