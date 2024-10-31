/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'reggaebow';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-04-04' : '2023-03-27')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-04-13' : '2023-04-05')
      .endOf('day');

    const description = `Hey mon, its time to jam with the sweet sounds and cool colours in the Reggaebow. In this event you score by beating chickens with Red, Yellow or Green traits in paid entry races. The more traits they have, the more points you score. The traits you want to look out for are:\n
<table>
<tbody>
    <tr>
      <td style="width: 100px;"><b>Color</b></td>
      <td style="text-align: left; padding: 0 10px;">Merah Red, Cherry Dusk, Joker's Jade, Screamin Green, Manic Mint, Wild Moss, English Mustard</td>
    </tr>
    <tr>
      <td style="width: 100px;"><b>Comb</b></td>
      <td style="text-align: left; padding: 0 10px;">Green, Red, Yellow</td>
    </tr>
    <tr>
      <td style="width: 100px;"><b>Wattle</b></td>
      <td style="text-align: left; padding: 0 10px;">Green, Red, Yellow</td>
    </tr>
    <tr>
      <td style="width: 100px;"><b>Beak</b></td>
      <td style="text-align: left; padding: 0 10px;">Yellow</td>
    </tr>
  </tbody>
</table>
So if your chicken beats an English Mustard, Green Comb & Wattle chicken with a Yellow beak, your chicken scores 4 points. Your chicken's best 40 races (in terms of points scored) out of their first 80 races during the Reggaebow are counted for their final score.\n
We’ll also be giving Tickets to chickens who have these colourful traits throughout the event. For every 10 races they run, they’ll earn tickets equal to the number of matching traits they have. Should that English Mustard, Green Comb & Wattle chicken with a Yellow beak run 37 races, they’ll have 12 tickets at the end. There is no limit to the number of tickets a chicken can get.\n
<b>Top 5 Prizes</b>\n
Chickens are competing in their Pecking Orders, and the highest scoring chickens in each Pecking Order will win the following.
<div style="text-align:left;width:fit-content;margin:auto">
<b>1st</b> - Prize Fund Share, Chicken Derby Worlds Land, Limited Land Decoration, Reggae Pendent
<b>2nd</b> - Chicken Derby Worlds Land, Limited Land Decoration, Reggae Pendent
<b>3rd</b> - Limited Land Decoration, Reggae Pendent
<b>4th to 10th</b> - Reggae Pendent
</div>
The Prize Fund Share is made from 50% of the rake collected from all races ran during the Reggaebow.\n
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
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
      <td>10%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
<b>Wearables</b>\n
Each chicken will win a reggae wearable for every 200 points they have.
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/reggaebow.png" alt="">
<b>Raffle</b>\n
Chickens who earn tickets will be entered into a raffle draw after the event. The prizes are
<div style="text-align:left;width:fit-content;margin:auto">
<b>- A Chicken</b>
<b>- Chicken Derby Worlds Land</b>
<b>- 2 x 5% Prize Fund Share</b>
<b>- 2 Fusion Serum</b>
</div>
Much love to you all and Happy Racing 🏁`;
    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Reggaebow',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: process.env.NODE_ENV === 'production' ? 80 : 10,
        groups: JSON.stringify(['peckingOrder']),
        rules: JSON.stringify({}),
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
