/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'team-tournament-5';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-09-21' : '2023-09-19')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-09-26' : '2023-09-24')
      .endOf('day');

    const description = `We’ve got ourselves a stand-off at the chicken corral. Four gangs of chickens, and this town is only big enough for one.
<%= group %>
From <%= startAt %> to <%= endAt %>, you will earn points when you run in paid entry races. Your best 100 races during the tournament will count towards your team’s score.\n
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
The more points your team has at the end of the tournament, the greater the prizes it’ll win.\n
<b>Prizes</b>\n
<b>The team with the highest score at the end of the tournament will win the following:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prizes for the Top 5 performing coops in the team
<div style="margin-left: 20px">- 1st 20% Prize Fund Share
- 2nd 12% Prize Fund Share
- 3rd 8% Prize Fund Share
- 4th 5% Prize Fund Share
- 5th 2 Fusion Serum
</div>- Each other player gets entry into a raffle for Fusion Serums and Limited Wearables
</div>
<b>The second place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prizes for the Top 5 performing coops in the team
<div style="margin-left: 20px">- 1st 13% Prize Fund Share
- 2nd 7% Prize Fund Share
- 3rd 5% Prize Fund Share
- 4th 2 Fusion Serum
- 5th 2 Fusion Serum
</div>- Each other player gets entry into a raffle for Fusion Serums and Common Wearables
</div>
<b>The third place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prizes for the Top 5 performing coops in the team
<div style="margin-left: 20px">- 1st 10% Prize Fund Share
- 2nd 6% Prize Fund Share
- 3rd 4% Prize Fund Share
- 4th 1 Fusion Serum
- 5th 1 Fusion Serum
</div>- Each other player gets entry into a raffle for Fusion Serum and Common Wearables
</div>
<b>The last place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prizes for the Top 3 performing coops in the team
<div style="margin-left: 20px">- 1st 5% Prize Fund Share
- 2nd 3% Prize Fund Share
- 3rd 2% Prize Fund Share
</div>- Each other player gets entry into a raffle for Fusion Serums and Common Wearables
</div>
The Prize Fund share is made of 50% of the rake collected from all races ran during the tournament. The Prize Fund will be at least 0.3 WETH.\n
Each player within the team raffles will get a number of raffle entries equal the number of points they earn during the tournament. Each player can only win 1 raffle prize.\n
Each player will also earn a wearable from their team’s outfit for every 150 points they score during the tournament. Anyone who scores the maximum 2500 points, will get the limited Golden Bullet Medallion.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/CowboyTournamentWearables.png" alt="">
You can meet up with your team on our discord. Best of luck and Happy Racing 🏁`;

    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Team Tournament',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: null,
        groups: JSON.stringify(['flocks']),
        rules: JSON.stringify({
          teams: ['Bawkers', 'Gallus Gallus', 'Lucky Cluckers', 'Powered Poultry'],
          points: {
            positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
            bestRaces: 100,
          },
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
