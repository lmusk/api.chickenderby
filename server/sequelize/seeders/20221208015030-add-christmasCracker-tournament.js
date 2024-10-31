/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'christmas-cracker';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-12-20' : '2022-12-08').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-01-02' : '2022-12-21').endOf('day');

    const description = `Chicken time, mistletoe and wine. Chickens racing to be first over the line.\n
From UTC ${startAt.format('HH:mm Do MMMM')} to UTC ${endAt.format('HH:mm Do MMMM')}, we are running the Christmas Cracker Tournament! Each time your chicken runs in a paid entry race, it’ll earn points based on its finishing position.\n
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
There are 5 leagues separated by Pecking Order. Only the first 30 races ran by a chicken in each league are counted.\n
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Mystery Wearable, Complete Santa Wearable Set, 5 x Fusion Serum, CDW Statue and CDW Land.
<b>2nd</b> - Mystery Wearable, Complete Santa Wearable Set, Fusion Serum and CDW Statue.
<b>3rd</b> - Mystery Wearable, Santa Wearable, Fusion Serum and CDW Statue.
<b>4th to 10th</b> - Mystery Wearable, Santa Wearable and Fusion Serum.</div>
Bonus presents are also given to the chickens who race the most during the tournament.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>50 Races</b> - Santa Wearable
<b>90 Races</b> - Mystery Statue
<b>120 Races</b> - Fusion Serum</div>
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FSantaOutfit.png?alt=media&token=c76985ed-783d-4689-b393-d19a13e441ba" width="200px" height="200px" />
</div>
Merry chickmas to all, and to all a good flight 🎄`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Christmas Cracker',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 30,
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
