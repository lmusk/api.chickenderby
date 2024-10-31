/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'dorkings-and-queens';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-02-04' : '2023-02-02').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-02-10' : '2023-02-08').endOf('day');

    const description = `Hear ye, hear ye. A Royal Gala is being held and all noble Dorkings and Queens are invited. Riches will be bestowed upon those who are seen in the company of the most noble couples.\n
Each chicken will score 1 point for each pair of Hen and Rooster Dorkings that they race with, in paid entry races. Races with a $15 or higher Prize Pool, award double points.\n
Chickens are competing against their own social class, and those with the most points at the end of the gala, will win these royal prizes.
<div style="text-align:left;width:fit-content;margin:auto">
<b>Top 80 in each Pecking Order</b> - Royal Wearable
<b>Top 40 in each Pecking Order</b> - Mystery Land Statue
<b>Top 10 in each Pecking Order</b> - Fusion Serum
</div>
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/dorkings_and_queens.png" alt="">
Also, all chickens who score more than 250 points shall be entered into a draw for a chance to win one of two pieces of Chicken Derby Land, and this 97% Dorking.\n
<img style="max-width:300px; max-height:300px; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/chickens/chkn19607.png" alt="">`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Dorkings and Queens',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 30,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          pair: {
            type: 'heritage',
            value: 'Dorking',
          },
          doubleCondition: {
            by: 'prizePool',
            value: 'higherOrSame',
          },
        },
      }),
      description,
      url: tournamentURL,
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { url: tournamentURL });
  },
};
