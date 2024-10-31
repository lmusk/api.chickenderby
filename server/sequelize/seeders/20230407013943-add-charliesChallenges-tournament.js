/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'charlies-challenges';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-04-16' : '2023-04-11')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-04-29' : '2023-04-24')
      .endOf('day');

    const description = `Attennnnnn-tion! This is Charlie’s Challenges. Over the next 14 days and nights, seven different challenges will be set to your chickens, each lasting 48 hours. Each challenge can reward up to a 100 points, and 1 ⭐ if you achieve the given goal in that challenge. Only paid entry races count. The most adaptable, dependable, and more importantly highest scoring chickens, will rank on top and win.\n

<%- challengeTable %>
<b>⭐ Prizes</b>\n
The following prizes are issued to each chicken who earn the pre-requiste amount of ⭐.
<div style="text-align:left;width:fit-content;margin:auto">
<b>5+ ⭐ :</b> Raffle Entry
<b>6+ ⭐ :</b> - Common or Uncommon Fatigues or Uniform
<b>7 ⭐  :</b> - Gold Star Dog Tags
</div>
The raffle prizes are:
<div style="text-align:left;width:fit-content;margin:auto">
<b>- A Chicken</b>
<b>- 50 USD</b>
<b>- 2 x 2 Fusion Serum</b>
<b>- Cool Shades</b>
</div>
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/charliesChallenges.png" alt="">
<b>Top 5 Prizes</b>\n
Chickens are competing in their Pecking Orders, and the highest scoring chickens in each Pecking Order will win the following.
<div style="text-align:left;width:fit-content;margin:auto">
<b>1st</b> - Prize Fund Share, Limited Land Decoration, Fusion Serum, Steel Dog Tags
<b>2nd</b> - Limited Land Decoration, Fusion Serum, Steel Dog Tags
<b>3rd</b> - Limited Land Decoration, Fusion Serum, Steel Dog Tags
<b>4th to 5th</b> - Limited Land Decoration, Fusion Serum
<b>6th to 10th</b> - Limited Land Decoration
</div>
The Prize Fund Share won by 1st place is dependent on their Pecking Order.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
      <th>E</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Prize Fund Share</b></td>
      <td>100 USD</td>
      <td>100 USD</td>
      <td>75 USD</td>
      <td>75 USD</td>
      <td>50 USD</td>
      <td>50 USD</td>
    </tr>
  </tbody>
</table>
Lace up your boots and march out.`;
    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Charlie’s Challenges',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: null,
        groups: JSON.stringify(['peckingOrder']),
        rules: JSON.stringify({
          maxPoints: 100,
          challengeDuration: process.env.NODE_ENV === 'production' ? 2880 : 30,
          challengeCount: 7,
        }),
        description,
        url: tournamentURL,
      },
    ]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { url: tournamentURL });
  },
};
