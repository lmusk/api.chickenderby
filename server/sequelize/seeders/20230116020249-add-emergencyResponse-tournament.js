/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentName = 'Emergency Response 🚑';
const tournamentUrl = 'emergency-response';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-01-18' : '2023-01-16').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-01-31' : '2023-01-29').endOf('day');

    const description = `Fire? Theft? Flood? Skull crushed by an anvil? Whatever the emergency you need a fast response, and only the fastest chickens will do.\n
Some new races have been called and only chickens with speedy talents can enter them:
Blue Rooster, Chickenapult, Coober, Dig, Fan Group, Flight?, Growth, Jetpack, Moving Walkway, Rollerblades and Royal Procession.\n
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points every time they finish an Emergency Response 🚑 race. Only the first 40 Emergency Response 🚑 races ran by each chicken are counted.\n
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
      <td>12</td>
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
The 10 best responders within each league at the end of the tournament, win.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Mystery Wearable, 1 Set of Emergency Response Wearables (their choice), 3 x Fusion Serum, CDW Statue and CDW Land.
<b>2nd</b> - Mystery Wearable, 1 Set of Emergency Response Wearables (their choice), Fusion Serum and CDW Statue.
<b>3rd</b> - Mystery Wearable, Emergency Response Wearable, Fusion Serum and CDW Statue.
<b>4th to 10th</b> - Mystery Wearable, Emergency Response Wearable.</div>
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/EmergencyResponseSets.png" alt="">
Additionally, bonus prizes are given to chickens that run in extra Emergency Response 🚑 races:\n
<div style="text-align:left;width:fit-content;margin:auto"><b>50 Races</b> - Emergency Response Wearable
<b>90 Races</b> - Mystery Statue
<b>120 Races</b> - Fusion Serum</div>

`;
    await queryInterface.bulkInsert('tournaments', [{
      name: tournamentName,
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 40,
      groups: JSON.stringify(['peckingOrder']),
      rules: JSON.stringify({
        points: {
          positions: [12, 10, 8, 6, 4, 3, 2, 1, 0, 0, 0, 0],
        },
        raceGroup: 11,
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
