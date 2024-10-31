/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'bald-chicken-hunt';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-11-22' : '2023-11-13')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-12-04' : '2023-11-25')
      .endOf('day');

    const description = `The Bald Chickens must be taken down a peg or two, and it is up to you to do it.\n
Each Bald Chicken chicken that your chicken beats in a paid entry race during this tournament shall score score your chicken points. The prizes you win at the end will be dependent on how many points you score.\n
<div style="text-align:left; width:fit-content; margin:auto;">
<div style="margin-left: 20px"><b>- Every 100 points</b> - One of our Old Chicken wearables
<b>- Every 300 points</b> - 2 Fusion Serum
<b>- Every 500 points</b> - Share of 0.4 WETH Prize Fund
</div></div>
There is a 1500 points cap.\n
<img style="width:100%; padding:20px;" src="https://d1kai45begfsqo.cloudfront.net/prizes/4_TournamentWearables_1.png" alt="">
Plus everyone who races a Bald Chicken during the tournament will win raffle tickets for every race their chicken runs. The number of points you score and the number of tickets you get is dependent on the prize pool of the race.\n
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
      <td><b>Points per Bald Chicken beaten</b></td>
      <td>1</td>
      <td>3</td>
      <td>5</td>
      <td>10</td>
    </tr>
    <tr>
      <td><b>Tickets earned per Bald Chicken raced</b></td>
      <td>1</td>
      <td>3</td>
      <td>5</td>
      <td>10</td>
    </tr>
  </tbody>
</table>
Raffle prizes will include WETH, Fusion Serum, Wearables and <a href="https://www.chickenderby.com/chicken-detail/33210/data" target="_blank">Chicken 1331</a>. Each chicken can only win 1 raffle prize.\n
Go out there and get those Bald Chickens. Happy Hunting 🏁
`;
    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Bald Chicken Hunt',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: null,
        groups: null,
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
