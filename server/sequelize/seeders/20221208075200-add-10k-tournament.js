/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = '10k-tournament';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-04-20' : '2022-04-20').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-05-03' : '2022-05-03').endOf('day');

    const description = 'There are 5 leagues, one per Pecking Order. Within each of the 5 leagues, the owner of any chicken who finishes 1st through 10th shall get a prize.';

    await queryInterface.bulkInsert('tournaments', [{
      name: '10k Tournament',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: '{}',
      description,
      url: tournamentUrl,
      status: 'disabled',
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { url: tournamentUrl });
  },
};
