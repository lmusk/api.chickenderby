/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'fusion-fest';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-05-04' : '2023-04-24')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-05-10' : '2023-04-30')
      .endOf('day');

    const description = `Fusion is live and it is time to run those fused chickens.\n
From <%= startAt %> to <%= endAt %>, your chickens will earn a Silver Ticket for each fused bird it races with (including itself) in paid entry races. So in a race with 5 fused chickens, every chicken there will get 5 Silver Tickets.
The top three finishers in each race will also earn Gold Tickets.
<div style="text-align:left;width:fit-content;margin:auto">
<b>1st</b> - 10 Gold Tickets
<b>2nd</b> - 5 Gold Tickets
<b>3rd</b> - 3 Gold Tickets
</div>
All races that have a Prize Pool of $15 or more will reward double tickets, Silver and Gold!\n
At the end of the event, the Top 10 ticket earning chickens in each Pecking Order will earn some bonus Gold Tickets.
<table>
<thead>
    <tr>
      <th><b>Position</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th to 10th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Gold Tickets</b></td>
      <td>100</td>
      <td>50</td>
      <td>30</td>
      <td>25</td>
      <td>20</td>
      <td>10</td>
    </tr>
  </tbody>
</table>
After the Fusion Fest is over, we’ll hold a special prize draw with the following prizes up for grabs.\n
<b>Silver Raffle</b>
<div style="text-align:left;width:fit-content;margin:auto">
4 x 5 Fusion Serum
5 x Mutant Wearable Set
1 x 1000 Gold Tickets
</div>
<b>Gold Raffle</b>
<div style="text-align:left;width:fit-content;margin:auto">
1 x $300
2 x $100
1 x <a href="https://www.chickenderby.com/chicken-detail/20069/data" target="_blank">Chicken 210</a>
2 x 10 Fusion Serum
</div>\n
We also have five sets of mutant wearables up for grabs. You’ll get a common wearable for every 150 tickets your chicken earns, and an uncommon wearable for every 400 tickets your chicken earns.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/MutantSets.png" alt="">
Find those fused fowls and face them. Happy racing 🏁`;
    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Fusion Fest',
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
