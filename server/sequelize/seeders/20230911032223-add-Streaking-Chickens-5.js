/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'streaking-chickens-5';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-09-14' : '2023-09-08').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-09-19' : '2023-09-14').endOf('day');

    const description = `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens.\n
From <%= startAt %> to <%= endAt %>, each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. If the race’s Prize Pool is $15 or more, they add 3 to their streak.\n
Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
Prizes will be be given based on the <span style="text-decoration: underline;">best streak</span> that each chicken achieves throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Best Streak 5+</b> : Raffle entry to win WETH, Fusion Serum and Limited Wearables
<b>Best Streak 10+</b> : Limited Streaky Bacon Suit or Dress
<b>Best Streak 15+</b> : Share of 0.2 WETH
</div>\n
<img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/StreakyBaconClothing.png" width="400px" height="auto" />
\n\nRaffle prizes are limited to 1 per chicken.\n
At the end of the event, the chicken with the <span style="text-decoration: underline;">Highest Current Streak</span> shall also win 0.1 WETH.\n
Happy Streaking 🥓`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Streaking Chickens',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({
        points: {
          positions: [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
          isConsecutivePoints: true,
          triple: {
            type: 'prizePoolUSD',
            value: 15,
          },
        },
      }),
      description,
      url: tournamentUrl,
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { url: tournamentUrl });
  },
};
