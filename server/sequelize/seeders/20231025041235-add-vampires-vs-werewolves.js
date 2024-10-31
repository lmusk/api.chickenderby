/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'vampires-vs-werewolves';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment
      .utc(isProduction ? '2023-11-02' : '2023-11-01')
      .startOf('day');
    const endAt = moment
      .utc(isProduction ? '2023-11-14' : '2023-11-13')
      .endOf('day');

    const description = `Holmes vs Moriarty. Good vs Evil. Chalk vs Cheese. Vampires vs Werewolves. One of these classic rivalries will be solved over 13 days and nights here on Chicken Derby, and given that it is halloween we’re going with the latter.
<%= group %>
From <%= startAt %> to <%= endAt %>, you will earn points when you run in paid entry races. Your best 200 races during the tournament will count towards your team’s score.\n
Races can have either 12 or 10 chickens, and will reward the following points\n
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
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>10</td>
      <td>7</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
      <td>-</td>
      <td>-</td>
    </tr>
  </tbody>
</table>
The more points your team has at the end of the tournament, the greater the prizes it’ll win.\n
<b>Prizes</b>\n
<b>The team with the highest score at the end of the tournament will win the following:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- WETH prizes for the Top 10 coops in the team
<div style="margin-left: 20px">- 1st: 22% Prize Fund Share
- 2nd: 17% Prize Fund Share
- 3rd: 12% Prize Fund Share
- 4th: 5% Prize Fund Share
- 5th to 10th: 2% Prize Fund Share each
- 11th to 20th: 2 Fusion Serum each
- Vampires vs Werewolves Gold Medal to all team members
</div>
</div>
<b>The runner ups will win the following:</b>
<div style="text-align:left; width:fit-content; margin:auto;">- WETH prizes for the Top 10 coops in the team
<div style="margin-left: 20px">- 1st: 12% Prize Fund Share
- 2nd: 8% Prize Fund Share
- 3rd: 4% Prize Fund Share
- 4th: 2% Prize Fund Share
- 5th to 10th: 1% Prize Fund each
- Common wearable to all other team members with at least 100 points
</div>
</div>
The Prize Fund share is made of 50% of the rake collected from all races ran during the tournament, and shall be a minimum of 0.5 WETH.\n
Each player will also earn a wearable from their team’s outfit for every 200 points they score during the tournament. As well as the very rare Platinum Vampires vs Werewolves medal, to the highest scoring player at the end of the tournament.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/VampiresWerewolvesSets.png" alt="">
You can meet up with your team on our discord. Best of luck and Happy Racing 🏁`;
    await queryInterface.bulkInsert('tournaments', [
      {
        name: 'Vampires vs Werewolves',
        discordUrl: 'http://discord.gg/chicken-derby',
        startAt: startAt.toDate(),
        endAt: endAt.toDate(),
        maxRaces: null,
        groups: JSON.stringify(['flocks']),
        rules: JSON.stringify({
          teams: ['Vampires', 'Werewolves'],
          points: {
            positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
            bestRaces: 200,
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
