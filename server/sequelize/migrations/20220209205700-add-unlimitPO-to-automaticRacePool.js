/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('autoRacePools', 'unlimitPO', {
      type: Sequelize.TINYINT(1).UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('autoRacePools', 'unlimitPO');
  },
};
