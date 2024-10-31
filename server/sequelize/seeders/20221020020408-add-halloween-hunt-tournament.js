/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentName = 'Halloween Hunt 🎃';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-10-22' : '2022-10-20').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-11-04' : '2022-11-02').endOf('day');

    const description = `Sharpen your machetes and blunten your anvils, from UTC ${startAt.format('HH:mm dddd Do MMMM')} to UTC ${endAt.format('HH:mm dddd Do MMMM')}, only the most violent of chickens will win, in the Halloween Hunt.\n
Some new races have crept into the game, and these are limited to only chickens with an offensive talent:
Anvil, CK-47, Machete, Teleport, Blue Egg, Helicopter, Cold Snap, Devolution and Black Hole.\n
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points every time they finish a Halloween Hunt race, within the league for whichever Pecking Order the race was in. Only the first 25 Halloween Hunt races ran by a chicken in each league are counted.\n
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
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>13</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
The 10 chickens with the most points in each league come the end of the hunt, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Halloween Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Halloween Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Halloween Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races (not just Halloween Hunt races) that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
In addition, each chicken that runs in at least 40 Halloween Hunt races during the tournament, shall win themselves a limited piece of Halloween clothing.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FHalloweenOutfits.png?alt=media&token=2490347a-bfa9-43f7-8161-8246789a2fab" alt="">
Brace yourselves and guard your chickens, the Halloween Hunt is on.
`;
    await queryInterface.bulkInsert('tournaments', [{
      name: tournamentName,
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 25,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [13, 10, 8, 6, 4, 3, 2, 1, 0, 0, 0, 0],
        },
        raceGroup: 10,
      }),
      description,
      url: 'halloween-hunt',
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { name: tournamentName });
  },
};
