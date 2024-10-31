/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'home-run-hitters-4';
// https://docs.google.com/document/d/1JTh9OOTfFZW1SDp6Y5iGxSOTzcO79Gg5vqB0VZ_r_Dg/edit#heading=h.2tf2yi3tv6te
module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-09-29' : '2023-09-28').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-10-04' : '2023-10-03').endOf('day');

    const description = `We’re back in the ball park and ready to take a swing and a hit. From <%= startAt %> to <%= endAt %>, it is the Home Run Hitters tournament!\n
Each chicken starts on home plate. They will advance a number of Bases, based on their finishing position in any paid entry race.\n
<table>
  <thead>
    <tr>
      <th><b>Finishing Position</b></th>
      <th>1st, 2nd or 3rd</th>
      <th>4th, 5th or 6th</th>
      <th>7th, 8th or 9th</th>
      <th>10th, 11th or 12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Bases Advanced	</b></td>
      <td>Home Run!</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Once your chicken makes it around the Bases and back to Home, it scores 1 Run.\n
When your chicken finishes 1st in race, then it's a Grand Slam, and all your chickens that are currently on Base at the time, will immediately advance to Home and score a Run each.\n
For every 25 runs a chicken scores, they’ll win their owner a Common Wearable. For every 40 runs they score, they’ll get a Limited Wearable too.\n
We’ll also have bonus prizes for the Top 10 chickens.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - 35% Prize Fund Share
<b>2nd</b> - 20% Prize Fund Share
<b>3rd</b> - 10% Prize Fund Share
<b>4th to 10th</b> - 5% Prize Fund Share each</div>
The Prize Fund Share is made of 50% of the tournament rake. The minimum Prize Fund will be 0.3 WETH.\n
Your chickens are up to bat and raring to go. Let’s Play Ball ⚾`;
    await queryInterface.bulkInsert('tournaments', [{
      name: 'Home Run Hitters',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({
        points: {
          positions: [4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1],
          basesAdvanced: true,
          maxBasePoints: 4,
          firstPlaceBonus: {
            increaseRunsAllChickens: true,
          },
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
