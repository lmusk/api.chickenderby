/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'sports-fans';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-05-16' : '2023-05-10')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-05-29' : '2023-05-23')
      .endOf('day');

    const description = `Time to team up and run out, our second team tournament is up and running!\n
<%= group %>\n
From <%= startAt %> to <%= endAt %>, you will earn points when you run in paid entry races. Your best 200 races during the tournament will count towards your team’s score.\n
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
Points are not per chicken, but are per player.\n
The more points your team has at the end of the tournament, the greater the prizes it’ll win.\n
<b>Prizes</b>\n
<b>The team with the highest score at the end of the tournament will win the following:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Each member gets a Limited Land Decoration
- Prize Fund Share to the Top 3 performing Coops in the Team
<div style="margin-left: 20px">- 1st 20%
- 2nd: 12%
- 3rd: 8%
</div>- Each member gets entry into a raffle for
<div style="margin-left: 20px">- A Chicken,
- 5% Prize Fund Share,
- 3 x 4 Fusion Serum,
- Unique Beer Hat Wearable (1 of 1)
</div>
</div><b>The second place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prize Fund Share to the Top 3 performing Coops in the Team
<div style="margin-left: 20px">- 1st 13%
- 2nd: 7%
- 3rd: 5%
</div>- 2 Fusion Serum raffled to 3 coops from the team
</div>
<b>The third place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prize Fund Share to the Top 3 performing Coops in the Team
<div style="margin-left: 20px">- 1st 10%
- 2nd: 6%
- 3rd: 4%
</div>- 2 Fusion Serum raffled to 2 coops from the team
</div>
<b>The last place team will get:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- Prize Fund Share to the Top 3 performing Coops in the Team
<div style="margin-left: 20px">- 1st 5%
- 2nd: 3%
- 3rd: 2%
</div>- 2 Fusion Serum raffled to 1 coop from the team
</div>
The Prize Fund share is made of 80% of the rake collected from all races ran during the tournament.\n
Each player within the team raffles will get a number of raffle entries equal the number of points they earn during the tournament. Each player can only win 1 raffle prize.\n
Each player will also earn a wearable from their team’s Sports Fan outfit for every 400 points they score.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/SportsFansWearables.png" alt="">
You can meet up with your team on our discord. Best of luck and Happy Racing 🏁`;

    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Team Tournament - Sport Fans',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: null,
        groups: JSON.stringify(['flocks']),
        rules: JSON.stringify({
          points: {
            positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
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
