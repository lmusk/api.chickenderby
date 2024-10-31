/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('results', 'chickens', {
      type: Sequelize.JSON,
      allowNull: true,
      defaultValue: null,
    }, { logging: console.log });
    await queryInterface.addColumn('results', 'raceProfiles', {
      type: Sequelize.JSON,
      allowNull: true,
      defaultValue: null,
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('results', 'chickens');
    await queryInterface.removeColumn('results', 'raceProfiles');
  },
};
