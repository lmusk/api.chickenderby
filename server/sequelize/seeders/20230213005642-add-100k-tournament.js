/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = '100k-tournament';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-02-15' : '2023-02-13').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-02-28' : '2023-02-26').endOf('day');

    const description = `We have had over 100,000 thousand races ran in Chicken Derby, so we're having a blowout to celebrate with our 100k tournament.\n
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
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto">
<b>1st</b> - 100k Gold Medal Wearable, 5 x Fusion Serum, CDW Statue, 5 Gold Tickets
<b>2nd</b> - 100k Silver Medal Wearable, 3 x Fusion Serum,CDW Statue, 3 Gold Tickets
<b>3rd</b> - 100k Bronze Medal Wearable, Fusion Serum, CDW Statue, 2 Gold tickets
<b>4th to 10th</b> - 100k Runnerup Medal Wearable, Fusion Serum, 1 Gold Ticket
</div>
After the tournament, those who have earned Gold Tickets will be entered into a live prize draw for these prizes.\n
<span style="font-size:18px;font-weight:bold;margin-bottom:0;">Gold Raffle Prizes</span>
1 WETH
<a href="https://www.chickenderby.com/chicken-detail/33157/data" target="_blank">Robot Chicken</a>
2 x Land
2 x Wearables Bundle (including some previous limited items)\n
We will also be giving 1 SIlver Ticket to each chicken for every 5 paid entry races they run in during the tournament. Silver ticket holders will be entered into one of three raffle draws, depending on their Pecking Order. The prizes available there are:\n
<span style="font-size:18px;font-weight:bold;margin-bottom:0;">Silver Raffle Prizes</span>
<b>S & A Prizes</b> - <a href="https://www.chickenderby.com/chicken-detail/33225/data" target="_blank">Jetpack Sultan</a>, Land, 2 x 0.1 WETH, 4 x 2 Fusion Serum, Wearable, Land Decoration
<b>B & C Prizes</b> - Land, 2 x 0.1 WETH,  2 x 2 Fusion Serum, 3 x Wearables, 2 x Land Decorations
<b>D & E Prizes</b> - Land, 1 x 0.1 WETH, 1 x 2 Fusion Serum, 4 x Wearables, 3 x Land Decorations\n
Thank you to everyone and Happy Racing 🏁`;

    await queryInterface.bulkInsert('tournaments', [{
      name: '100k Tournament',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 100,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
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
