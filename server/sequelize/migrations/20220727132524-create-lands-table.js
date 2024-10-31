/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('lands', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      territory: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      borough: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      positionX: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      positionY: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      farmingPlots: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      building: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      feature: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      image: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });
  },
  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('lands');
  },
};
