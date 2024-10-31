/* eslint-disable max-len */
const moment = require('moment-timezone');

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-11-19' : '2022-11-15').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-12-02' : '2022-11-28').endOf('day');

    const description = `It is time to feast on potatoes, yams, cranbury sauce, turk…. ham and all the other good stuff. Once your belly is fully though, their is always space for another helping.\n
From ${startAt.format('HH:mm dddd Do MMMM')} to ${endAt.format('HH:mm dddd Do MMMM')}, all the chickens will be racing in Thanksgiving tournament for points. There are 5 leagues (separated by Pecking Orders), and your chicken will earn points when they race, within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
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
Each day a different race traits will be revealed and races with any of those traits that start on that day will reward double points. Each terrain and distance will appear twice during the tournament. Races with an Entry Fee of $1.00 or more will always give double points.\n
The 10 chickens with the most points in each league at the end of the tournament will win the following.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Thanksgiving Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
There are also prizes for running your chicken frequently during the event. If you race your chicken at least 60 times during the tournament, you’ll get one of these limited wearables.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FFemalePilgrim.png?alt=media&token=526521d5-d4d2-4291-abba-9fefea834696" width="200px" height="200px" />
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FMalePilgrim.png?alt=media&token=772f0b6c-f4e8-4416-ab56-fdb6fb0d2fd7" width="200px" height="200px" />
</div>
Fill your stomach with a double helping of points in our Thanksgiving tournament.`;

    const dailyDoubleDataLive = [
      {
        date: '2022-11-19',
        type: 'terrain',
        value: 'Sand',
      }, {
        date: '2022-11-20',
        type: 'distance',
        value: 120,
      }, {
        date: '2022-11-21',
        type: 'terrain',
        value: 'Road',
      }, {
        date: '2022-11-22',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Dirt',
        }, {
          type: 'distance',
          value: 100,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-23',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 160,
        }, {
          type: 'terrain',
          value: 'Grass',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-24',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Track',
        }, {
          type: 'distance',
          value: 140,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-25',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 200,
        }, {
          type: 'terrain',
          value: 'Sand',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-26',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Snow',
        }, {
          type: 'distance',
          value: 200,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-27',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 100,
        }, {
          type: 'terrain',
          value: 'Road',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-28',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Track',
        }, {
          type: 'terrain',
          value: 'Dirt',
        }, {
          type: 'distance',
          value: 180,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-29',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Rock',
        }, {
          type: 'distance',
          value: 120,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-30',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Grass',
        }, {
          type: 'distance',
          value: 160,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-12-01',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 180,
        }, {
          type: 'terrain',
          value: 'Snow',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-12-02',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Rock',
        }, {
          type: 'distance',
          value: 140,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      },
    ];

    const dailyDoubleDataTest = [
      {
        date: '2022-11-15',
        type: 'feeUSD',
        value: 1,
      }, {
        date: '2022-11-16',
        type: 'terrain',
        value: 'Road',
      }, {
        date: '2022-11-17',
        type: 'terrain',
        value: 'Dirt',
      }, {
        date: '2022-11-18',
        type: 'distance',
        value: 160,
      }, {
        date: '2022-11-19',
        type: 'terrain',
        value: 'Track',
      }, {
        date: '2022-11-20',
        type: 'distance',
        value: 200,
      }, {
        date: '2022-11-21',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Rock',
        }, {
          type: 'distance',
          value: 140,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-22',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Dirt',
        }, {
          type: 'distance',
          value: 100,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-23',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 160,
        }, {
          type: 'terrain',
          value: 'Grass',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-24',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Track',
        }, {
          type: 'distance',
          value: 140,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-25',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 200,
        }, {
          type: 'terrain',
          value: 'Sand',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-26',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Snow',
        }, {
          type: 'distance',
          value: 200,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-27',
        type: 'multiple',
        value: [{
          type: 'distance',
          value: 100,
        }, {
          type: 'terrain',
          value: 'Road',
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      }, {
        date: '2022-11-28',
        type: 'multiple',
        value: [{
          type: 'terrain',
          value: 'Track',
        }, {
          type: 'terrain',
          value: 'Dirt',
        }, {
          type: 'distance',
          value: 180,
        }, {
          type: 'feeUSD',
          value: 1,
        }],
      },
    ];
    await queryInterface.bulkUpdate('tournaments', {
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
          double: {
            by: 'day',
            data: isProduction ? dailyDoubleDataLive : dailyDoubleDataTest,
          },
        },
      }),
      description,
    }, {
      url: 'thanksgiving-double-helpings',
    });
  },
  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-11-19' : '2022-11-15').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-12-02' : '2022-11-28').endOf('day');

    const description = `It is time to feast on potatoes, yams, cranbury sauce, turk…. ham and all the other good stuff. Once your belly is fully though, their is always space for another helping.\n
From ${startAt.format('HH:mm dddd Do MMMM')} to ${endAt.format('HH:mm dddd Do MMMM')}, all the chickens will be racing in Thanksgiving tournament for points. There are 5 leagues (separated by Pecking Orders), and your chicken will earn points when they race, within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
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
Each day a different race trait will be revealed and races with that trait that start on that day will reward double points. Each terrain and distance will appear once during the tournament. On the final day, all races with an Entry Fee of at least $1.00 will reward double points.\n
The 10 chickens with the most points in each league at the end of the tournament will win the following.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Thanksgiving Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
Also each chicken that runs in at least 60 paid entry races during the tournament, shall win themselves a limited piece of Thanksgiving clothing.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FFemalePilgrim.png?alt=media&token=526521d5-d4d2-4291-abba-9fefea834696" width="200px" height="200px" />
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FMalePilgrim.png?alt=media&token=772f0b6c-f4e8-4416-ab56-fdb6fb0d2fd7" width="200px" height="200px" />
</div>
Fill your stomach with a double helping of points in our Thanksgiving tournament.`;

    const dailyDoubleDataLive = [
      {
        date: '2022-11-19',
        type: 'terrain',
        value: 'Sand',
      }, {
        date: '2022-11-20',
        type: 'distance',
        value: 120,
      }, {
        date: '2022-11-21',
        type: 'terrain',
        value: 'Road',
      }, {
        date: '2022-11-22',
        type: 'terrain',
        value: 'Dirt',
      }, {
        date: '2022-11-23',
        type: 'distance',
        value: 160,
      }, {
        date: '2022-11-24',
        type: 'terrain',
        value: 'Track',
      }, {
        date: '2022-11-25',
        type: 'distance',
        value: 200,
      }, {
        date: '2022-11-26',
        type: 'terrain',
        value: 'Snow',
      }, {
        date: '2022-11-27',
        type: 'distance',
        value: 100,
      }, {
        date: '2022-11-28',
        type: 'distance',
        value: 140,
      }, {
        date: '2022-11-29',
        type: 'terrain',
        value: 'Rock',
      }, {
        date: '2022-11-30',
        type: 'terrain',
        value: 'Grass',
      }, {
        date: '2022-12-01',
        type: 'distance',
        value: 180,
      }, {
        date: '2022-12-02',
        type: 'feeUSD',
        value: 1,
      },
    ];

    const dailyDoubleDataTest = [
      {
        date: '2022-11-15',
        type: 'feeUSD',
        value: 1,
      }, {
        date: '2022-11-16',
        type: 'terrain',
        value: 'Road',
      }, {
        date: '2022-11-17',
        type: 'terrain',
        value: 'Dirt',
      }, {
        date: '2022-11-18',
        type: 'distance',
        value: 160,
      }, {
        date: '2022-11-19',
        type: 'terrain',
        value: 'Track',
      }, {
        date: '2022-11-20',
        type: 'distance',
        value: 200,
      }, {
        date: '2022-11-21',
        type: 'terrain',
        value: 'Snow',
      }, {
        date: '2022-11-22',
        type: 'distance',
        value: 100,
      }, {
        date: '2022-11-23',
        type: 'distance',
        value: 140,
      }, {
        date: '2022-11-24',
        type: 'terrain',
        value: 'Rock',
      }, {
        date: '2022-11-25',
        type: 'terrain',
        value: 'Grass',
      }, {
        date: '2022-11-26',
        type: 'distance',
        value: 180,
      }, {
        date: '2022-11-27',
        type: 'terrain',
        value: 'Sand',
      }, {
        date: '2022-11-28',
        type: 'distance',
        value: 120,
      },
    ];
    await queryInterface.bulkUpdate('tournaments', {
      rules: JSON.stringify({
        points: {
          positions: [25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
          double: {
            by: 'day',
            data: isProduction ? dailyDoubleDataLive : dailyDoubleDataTest,
          },
        },
      }),
      description,
    }, {
      url: 'thanksgiving-double-helpings',
    });
  },
};
