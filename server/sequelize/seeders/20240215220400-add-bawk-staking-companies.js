module.exports = {
  async up(queryInterface, Sequelize) {
    const companies = [
      {
        id: 1,
        name: 'AVIAN RACING',
      },
      {
        id: 2,
        name: 'BLUE ROOSTER',
      },
      {
        id: 3,
        name: 'FOWL INNOVATIONS',
      },
      {
        id: 4,
        name: 'BeakBets Limited',
      },
      {
        id: 5,
        name: 'GoldenNest & Co',
      },
    ];

    await queryInterface.bulkInsert('bawkStakingCompanies', companies);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('bawkStakingCompanies', {});
  },
};
