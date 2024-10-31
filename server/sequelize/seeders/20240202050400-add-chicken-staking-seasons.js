const moment = require('moment-timezone');

module.exports = {
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const numberOfSeasons = 36;
    const numberOfDaysPerSeason = isProduction ? 28 : 1;

    const seasons = [];
    let i = 0;

    let startsAt = moment
      .utc(isProduction ? '2024-05-07' : '2024-04-04')
      .startOf('day');

    while (i < numberOfSeasons) {
      const endsAt = startsAt.clone().add(numberOfDaysPerSeason - 1, 'day').endOf('day');
      seasons.push({
        id: i + 1,
        startsAt: startsAt.toDate(),
        endsAt: endsAt.toDate(),
      });

      startsAt = endsAt.clone().add(1, 'day').startOf('day');
      i += 1;
    }

    await queryInterface.bulkInsert('chickenStakingSeasons', seasons);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('chickenStakingSeasons', {});
  },
};
