/* eslint-disable no-console */
module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('tournamentRankings', 'secondPoints', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('tournamentRankings', 'secondPoints', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    }, { logging: console.log });
  },
};
