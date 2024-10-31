const moment = require('moment-timezone');

const SEASON_DESCRIPTION = (initialPoPoints, promotionPercent, demotionPercent) => `A chicken's Pecking Order determines which races it can run in. The highest Pecking Order is S, then A, B, C, D and finally E.\n
At the start of a season every chicken's Pecking Order is locked. Each chicken is also given ${initialPoPoints} POP (Pecking Order Points).\n
Chickens gain and lose POP in paid entry races. The amount they gain or lose is based on their Finishing Position.\n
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
      <td><b>POP</b></td>
      <td>+15</td>
      <td>+7</td>
      <td>+2</td>
      <td>-2</td>
      <td>-2</td>
      <td>-2</td>
      <td>-2</td>
      <td>-2</td>
      <td>-2</td>
      <td>-3</td>
      <td>-4</td>
      <td>-5</td>
    </tr>
  </tbody>
</table>\n
At the end of a season, the Top ${promotionPercent}% of chickens within each Pecking Order, based on their POP, are promoted.
The Bottom ${demotionPercent}% of chickens within each Pecking Order are also demoted.
A chicken must run in at least 1 race each season to be considered for promotion/demotion. Then a new season begins.`;

const seasons  = [{
  name: 'Early April 2023',
  startsAt: moment.utc('2023-04-01').startOf('day').toDate(),
  endsAt: moment.utc('2023-04-15').endOf('day').toDate(),
  promotionPercent: 15,
  demotionPercent: 15,
}, {
  name: 'Late April 2023',
  startsAt: moment.utc('2023-04-16').startOf('day').toDate(),
  endsAt: moment.utc('2023-04-30').endOf('day').toDate(),
  promotionPercent: 15,
  demotionPercent: 15,
}];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

    await queryInterface.bulkInsert('seasons', seasons.map((season) => ({
      ...season,
      description: SEASON_DESCRIPTION(1000, 15, 15),
    })));
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('seasons', {
      name: seasons.map((season) => season.name),
    });
  },
};
