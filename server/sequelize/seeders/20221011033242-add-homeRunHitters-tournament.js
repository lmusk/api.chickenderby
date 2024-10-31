/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentName = 'Home Run Hitters';
// https://docs.google.com/document/d/1JTh9OOTfFZW1SDp6Y5iGxSOTzcO79Gg5vqB0VZ_r_Dg/edit#heading=h.2tf2yi3tv6te
module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-10-13' : '2022-10-12').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-10-19' : '2022-10-18').endOf('day');

    const description = `The bases are loaded and your chickens are up to bat. Are they on the ball, or shall it be a swing and miss in our Home Run Hitters event.\n
Each chicken that scores at least 25 Runs over the next week shall win themselves one of these limited pieces of Baseball Uniforms.
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FBaseballSets.png?alt=media&token=af65be93-9ce6-4981-a6d6-59207b59e6c2" alt="">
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
      <td><b>Bases Advanced</b></td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Once your chicken makes it round 3 Bases and back to Home, it scores 1 Run.\n
Additionally, when your chicken finishes 1st in a race, then it's a Grand Slam, and all your chickens that are currently on Base at that time, will immediately advance to Home and score a Run each.\n
Every user that gets a chicken to 25 Runs will also be entered into a draw, where we are giving away an NFT Chicken and a piece of Land with a stadium for Chicken Derby Worlds.\n
The event runs from UTC ${startAt.format('HH:mm dddd Do MMMM')} to UTC ${endAt.format('HH:mm dddd Do MMMM')}.\n
So get your chickens out of the dugout and onto the plate. The pitcher is throwing a curve ball and you need to hit it out of the park. Insert another baseball metaphor here. Happy Racing!`;
    await queryInterface.bulkInsert('tournaments', [{
      name: tournamentName,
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
      url: 'home-run-hitters',
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { name: tournamentName });
  },
};
