/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentName = 'Cut The Mustard';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2022-11-09' : '2022-11-03').startOf('day');
    const endAt = moment.utc(isProduction ? '2022-11-15' : '2022-11-09').endOf('day');

    const description = `Tally-ho gentlechickens, the chase is a foot and the foot is fast. Those blasted English Mustard chickens have flown the coop, and we must flush them out.
Each English Mustard chicken that your chicken beats in a paid entry race during this event shall score your chicken 1 point. Get to 40 points and you’ll earn yourself one of these fine items of attire.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FCutTheMustardItems.png?alt=media&token=efc90c9a-3a43-4a8c-8367-3e5a67fa6d8c" alt="">
Anyone who gets a chicken to 40 points will also be entered into a prize draw for a piece of Land in Chicken Derby Worlds, and for this 95% Perfection, Cold Snap Dorking.
<img style="max-width:300px; max-height:300px; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/V2%2Fchkn21892.png?alt=media" alt="">
For those who own English Mustard chickens, you can also win a share of the Prize Fund, which is made of 5% of all entry fees collected during the event. Each time you race an English Mustard chicken in a paid entry race, you’ll get 1 ticket for a prize draw. There will be 5 prize draws, 1 per pecking order. So if you race your chicken 10 times in A and 20 times in B, you’ll have 10 tickets for the A draw and 20 tickets for the B draw. The winner of each of the prize draws shall get themselves 20% of the Prize Fund.\n
The event runs from UTC ${startAt.format('HH:mm dddd Do MMMM')} to UTC ${endAt.format('HH:mm dddd Do MMMM')}.
The prize draw will be done live via a livestream shortly afterwards
`;
    await queryInterface.bulkInsert('tournaments', [{
      name: tournamentName,
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({}),
      description,
      url: 'cut-the-mustard',
    }]);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('tournaments', { name: tournamentName });
  },
};
