/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'summer-party';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-06-13' : '2023-06-09').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-06-27' : '2023-06-23').endOf('day');

    const description = `From <%= startAt %> to <%= endAt %>, your chicken will earn points in paid entry races, depending on its finishing position.\n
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
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - 50% of Pecking Order’s Prize Fund
<b>2nd</b> - 30% of Pecking Order’s Prize Fund
<b>3rd</b> - 15% of Pecking Order’s Prize Fund
<b>4rd</b> - 5% of Pecking Order’s Prize Fund
<b>5rd</b> - 5th - 2 Fusion Serum</div>
The Pecking Order’s Prize Fund is made from 5% of all entry fees collected from races, that are ran in that Pecking Order, during the tournament. The more races that are ran in a Pecking Order, the bigger the pot becomes.\n
Also each chicken will also get a Limited Summer Wearable for every 250 points they score.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/SummerWearables.png" alt="">
`;
    await queryInterface.bulkInsert('tournaments', [{
      name: 'Summer Party Tournament',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
          bestRaces: 50,
          maxRaces: 100,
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
