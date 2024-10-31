/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentURL = 'clans-of-hogmanay';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-01-06' : '2023-01-04').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-01-12' : '2023-01-10').endOf('day');

    const description = `Should auld chickens be forgot
and never brought to race?
Should auld chickens be forgot
and the races of auld lang syne?\n
Nay! Ye chooks need t’ race t’gether fur a chance t’win in da Clans ov Hogmanay eevunt!\n
You have 1 week to earn 50 races with your chickens. For each chicken you get to 50 races, you’ll win a piece of this fine highland wear.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FClansOfHogmanay.png?alt=media&token=5f8adedb-4a75-496c-9901-5d5b6977c77d" alt="">
Get a chicken to 90 races, and you’ll also win a limited Land Statue.\n
Get a chicken to 120 races, and you’ll earn a Fusion Serum too.\n
Your chicken will get +1 race for each paid entry race that it starts in during the event. Enter 2 chickens into the same race, and if 1 of them podiums, both chickens will earn +2 races instead. If both podium, they’ll both earn +4 races instead. So racing your chickens together will help you win faster.\n
Ye ‘ave seven days, from Midnigh’ on Friday 6th January till Mudnight on Friday 13th January, Scotland time.\n
So get yer chooks oot an racin t’gether, t’ win in da Cluns ov -ogmanay!
`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Clans Of Hogmanay',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({}),
      description,
      url: tournamentURL,
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { url: tournamentURL });
  },
};
