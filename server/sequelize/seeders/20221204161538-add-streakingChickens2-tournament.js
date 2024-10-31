/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'streaking-chickens-2';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-12-06' : '2022-12-05').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-12-12' : '2022-12-11').endOf('day');

    const description = `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens in the Streaking Chickens 2 event.\n
From UTC ${startAt.format('HH:mm Do MMMM')} to UTC ${endAt.format('HH:mm Do MMMM')}, , each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
Prizes will be be given based on the <span style="text-decoration: underline;">best streak</span> that each chicken achieves throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Streak 6+</b> : Entry into a draw for 1 of 3 Land
<b>Streak 10+</b> : Limited Streaky Bacon Hat
<b>Streak 13+</b> : Limited Land Decoration
<b>Streak 15+</b> : Mystery Prize</div>
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2Fclothing_head_streakyBaconHat.png?alt=media&token=60c1135d-8f5a-4e3f-9b9e-d9c4b845b943" width="200px" height="200px" />
\nAfter the event, the chicken with the <span style="text-decoration: underline;">Highest Active Streak</span> shall win this <a href="https://www.chickenderby.com/chicken-detail/33148/data" target="_blank">100% Sultan</a>. If multiple chickens tie for highest active streak, one will be chosen at random, with all others winning the mystery prize.`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Streaking Chickens 2',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({
        points: {
          positions: [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
          isConsecutivePoints: true,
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
