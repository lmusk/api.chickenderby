/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('seasons', 'promotionPercent', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 15,
    }, { logging: console.log });
    await queryInterface.changeColumn('seasons', 'demotionPercent', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 15,
    }, { logging: console.log });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('seasons', 'promotionPercent', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 20,
    }, { logging: console.log });
    await queryInterface.changeColumn('seasons', 'demotionPercent', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 20,
    }, { logging: console.log });
  },
};
