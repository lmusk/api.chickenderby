/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'birthday-bash-2';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-07-11' : '2023-07-05').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-07-16' : '2023-07-13').endOf('day');

    const description = `It’s been 2 years since the Chicken Derby mint so we’re throwing a party with a special $1000 prize going to one deserving winner.
From <%= startAt %> to <%= endAt %>, your chicken will earn points in paid entry races, depending on its finishing position.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
There are 6 leagues separated by Pecking Order. Each chicken’s best 30 races, out of their first 60 races during the tournament, are counted.\n
The chickens with the most points in each Pecking Order come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - 50% of Pecking Order’s Prize Fund + Limited 2nd Birthday Hat
<b>2nd</b> - 30% of Pecking Order’s Prize Fund + Limited 2nd Birthday Hat
<b>3rd</b> - 15% of Pecking Order’s Prize Fund + Limited 2nd Birthday Hat
<b>4th</b> - 5% of Pecking Order’s Prize Fund + Limited 2nd Birthday Hat
<b>5th</b> - 2 Fusion Serum + Limited 2nd Birthday Hat
<b>6th to 10th</b> - Limited 2nd Birthday Hat</div>
The Pecking Order’s Prize Fund is made from <b>100% of the rake</b> collected from races that are ran in that Pecking Order, during the tournament. The more races that are ran in a Pecking Order, the bigger the pot becomes.\n
<img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/head_secondbirthdaycakehat.png" width="200px" height="200px" alt="">\n
Each chicken will also get one of these Limited Birthday Wearables for every 100 points they score.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/CommonBirthdayWearables.png" alt="">\n
Finally, The Top scoring chicken, irregardless of Pecking Order, shall win the grand prize of $1000!\n
Light the candles and don your birthday suit, the 2nd Birthday Bash has begun!
`;
    await queryInterface.bulkInsert('tournaments', [{
      name: '2nd Birthday Bash',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 60,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
          bestRaces: 30,
          maxRaces: 60,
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
