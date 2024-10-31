const moment = require('moment-timezone');

const tournamentUrl = 'presidents-challenge';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2024-02-19' : '2024-02-16').startOf('day');
    const endAt = moment.utc(isProduction ? '2024-03-03' : '2024-02-28').endOf('day');

    const description = `It’s George Washington’s birthday and he needs to find the greatest chicken within these United States.\n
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
There are 6 leagues separated by Pecking Order. Each chicken’s best 50 races, out of their first 100 races during the tournament, are counted.\n
The chickens with the most points in each Pecking Order come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - 45% of Pecking Order’s Prize Fund + Uncle Sam Hat
<b>2nd</b> - 25% of Pecking Order’s Prize Fund + Uncle Sam Hat
<b>3rd</b> - 15% of Pecking Order’s Prize Fund + Uncle Sam Hat
<b>4th</b> - 5% of Pecking Order’s Prize Fund + Uncle Sam Hat
<b>5th</b> - 2 Fusion Serum + Uncle Sam Hat</div>
10% of each Pecking Order’s Prize Fund will also be won by the chicken that gets the most podium finishes in a Pecking Order in races with a $2 Entry Fee or more.\n
The Pecking Order’s Prize Fund is made from 5% of all entry fees collected from races, that are ran in that Pecking Order, during the tournament. The more races that are ran in a Pecking Order, the bigger the pot becomes. The total Prize Fund will be a minimum of 0.5 WETH.\n
Each chicken will also get a President’s wearable, for every 150 points they score during the tournament.\n
We want YOU for Chicken Derby.`;
    await queryInterface.bulkInsert('tournaments', [{
      name: 'President’s Challenge',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 100,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
          bestRaces: 50,
          maxRaces: 100,
          conditions: [],
        },
        secondPoints: {
          positions: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          bestRaces: 100,
          maxRaces: 100,
          conditions: [{
            feeUSD_min: 2,
          }],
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
