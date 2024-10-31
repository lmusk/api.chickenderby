const tournamentName = 'Daily Double';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('tournaments', {
      url: 'daily-double',
    }, { name: tournamentName });
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('tournaments', {
      url: null,
    }, { name: tournamentName });
  },
};
