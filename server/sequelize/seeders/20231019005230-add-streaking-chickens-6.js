/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'streaking-chickens-6';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-10-20' : '2023-10-18').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-10-26' : '2023-10-24').endOf('day');

    const description = `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens.\n
From <%= startAt %> to <%= endAt %>, each time your chicken finishes 1st through 8th in any paid entry race, they raise their streak. How much it raises by depends on the Prize Pool of the race.\n
<table>
<thead>
    <tr>
      <th><b>Prize Pool</b></th>
      <th>$0 to $9.99</th>
      <th>$10 to $19.99</th>
      <th>$20 to $39.99</th>
      <th>$40+</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>+Streak</b></td>
      <td>1</td>
      <td>3</td>
      <td>5</td>
      <td>10</td>
    </tr>
  </tbody>
</table>
Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
Prizes will be be given based on the <span style="text-decoration: underline;">best streak</span> that each chicken achieves throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Best Streak 5+</b> : Raffle entry to win WETH, Fusion Serum and Limited Wearables
<b>Best Streak 11+</b> : A Limited Costume Wearable
<b>Best Streak 18+</b> : Share of 0.2 WETH
</div>\n
Raffle prizes are limited to 1 per chicken.\n
At the end of the event, the chicken with the <span style="text-decoration: underline;">Highest Current Streak</span> shall also win 0.05 WETH.\n
<img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/3_TournamentWearables_1.png" width="100%" height="auto" />
\n\nHappy Streaking 🥓`;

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
            value: 10,
          },
          fivefold: {
            type: 'prizePoolUSD',
            value: 20,
          },
          tenfold: {
            type: 'prizePoolUSD',
            value: 40,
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
