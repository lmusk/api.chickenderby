module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('settings', [{
      name: 'marketplace-sync',
      value: 'true',
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('settings', {
      name: 'marketplace-sync',
    });
  },
};
