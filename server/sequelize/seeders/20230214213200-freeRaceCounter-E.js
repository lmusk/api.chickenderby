const freeRaceCounters = [{
  name: 'freeRaceCounterE',
  value: '0',
}];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => queryInterface.bulkInsert('settings', freeRaceCounters),

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    const names = freeRaceCounters.map((counter) => counter.name);

    await queryInterface.bulkDelete('settings', {
      name: names,
    });
  },
};
