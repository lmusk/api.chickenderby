const moment = require('moment-timezone');

const SEASON_DESCRIPTION = (initialPoPoints) => `A chicken's Pecking Order determines which races it can run in. The highest Pecking Order is S, then A, B, C and finally D.\n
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
At the end of a season, the Top 20% of chickens within each Pecking Order, based on their POP, are promoted.
The Bottom 20% of chickens within each Pecking Order are also demoted.
A chicken must run in at least 1 race each season to be considered for promotion/demotion. Then a new season begins.`;

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const seasons = [];
    if (isProduction) {
      seasons.push({
        name: 'Late December 2022',
        startsAt: moment.utc().startOf('day').toDate(),
        endsAt: moment.utc('2023-01-02').endOf('day').toDate(),
      }, {
        name: 'Early January 2023',
        startsAt: moment.utc('2023-01-03').startOf('day').toDate(),
        endsAt: moment.utc('2023-01-16').endOf('day').toDate(),
      }, {
        name: 'Late January 2023',
        startsAt: moment.utc('2023-01-17').startOf('day').toDate(),
        endsAt: moment.utc('2023-01-31').endOf('day').toDate(),
      }, {
        name: 'Early February 2023',
        startsAt: moment.utc('2023-02-01').startOf('day').toDate(),
        endsAt: moment.utc('2023-02-14').endOf('day').toDate(),
      }, {
        name: 'Late February 2023',
        startsAt: moment.utc('2023-02-15').startOf('day').toDate(),
        endsAt: moment.utc('2023-02-28').endOf('day').toDate(),
      });
    } else {
      seasons.push({
        startsAt: moment.utc().add(10, 'minutes').toDate(),
        endsAt: moment.utc().add(30, 'minutes').toDate(),
      }, {
        startsAt: moment.utc().add(30, 'minutes').add(1, 'second').toDate(),
        endsAt: moment.utc().add(50, 'minutes').add(1, 'second').toDate(),
      });
    }

    await queryInterface.bulkInsert('seasons', seasons.map((season) => ({
      ...season,
      description: SEASON_DESCRIPTION(1000),
    })));
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('seasons', {});
  },
};
