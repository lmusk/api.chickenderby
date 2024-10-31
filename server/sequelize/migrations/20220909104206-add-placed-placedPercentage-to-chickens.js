/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('chickens', 'placed', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    }, { logging: console.log });
    await queryInterface.addColumn('chickens', 'placedPercentage', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('chickens', 'placed');
    await queryInterface.removeColumn('chickens', 'placedPercentage');
  },
};
