/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('chickenStakingSeasons', 'status', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'pending',
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('chickenStakingSeasons', 'status');
  },
};
