module.exports = {
  up: async (queryInterface, Sequelize) => queryInterface.addColumn('races', 'is_paid', {
    allowNull: false,
    type: Sequelize.TINYINT(1).UNSIGNED,
    defaultValue: 0,
  // eslint-disable-next-line no-console
  }, { logging: console.log }),

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => queryInterface.removeColumn('races', 'is_paid'),
};
