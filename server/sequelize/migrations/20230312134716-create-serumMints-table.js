/* eslint-disable no-console */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('serumMints', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userWalletId: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      serumId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      amount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      signature: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      status: {
        allowNull: false,
        defaultValue: 'pending',
        type: Sequelize.ENUM('pending', 'success', 'error'),
      },
      paidStatus: {
        allowNull: false,
        defaultValue: 'unpaid',
        type: Sequelize.ENUM('unpaid', 'receiptNotReady', 'paid', 'error', 'postponed'),
      },
      error: {
        allowNull: true,
        defaultValue: null,
        type: Sequelize.JSON,
      },
      transactionHash: {
        allowNull: true,
        defaultValue: null,
        type: Sequelize.STRING,
      },
      txHashes: {
        allowNull: true,
        type: Sequelize.JSON,
        defaultValue: null,
      },
      data: {
        allowNull: true,
        type: Sequelize.JSON,
        defaultValue: null,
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

    await queryInterface.addConstraint('serumMints', {
      type: 'foreign key',
      fields: ['serumId'],
      name: 'serumMintsSerumId',
      references: {
        table: 'serums',
        field: 'id',
      },
    }, { logging: console.log });

    await queryInterface.addConstraint('serumMints', {
      type: 'foreign key',
      fields: ['userWalletId'],
      name: 'serumMintsUserWalletIds',
      references: {
        table: 'userWallets',
        field: 'id',
      },
    }, { logging: console.log });
  },
  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('serumMints');
  },
};
