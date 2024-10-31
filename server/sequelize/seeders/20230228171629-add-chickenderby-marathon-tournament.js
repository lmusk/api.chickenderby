/* eslint-disable max-len */
const moment = require('moment-timezone');

const tournamentUrl = 'chickenderby-80s-marathon';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-03-03' : '2023-02-28').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-03-12' : '2023-03-09').endOf('day');

    const description = `Your chickens are good in a sprint, but how are they over long distance? We're about to find out as you race your chicken to do the 26.1 Miles (42,195 meters) required to complete the 80s Marathon.\n
From <%= startAt %> to <%= endAt %>, the distance of each paid entry race ran by your chicken will be cumulatively added together. At the end you'll win a prize depending on how far your chicken has got.\n
<div style="text-align:left;width:fit-content;margin:auto">
<b>Quarter-Marathon</b> - 10,549m - Entry to the Marathon Raffle to win a Chicken
<b>Half-Marathon</b> - 21,098m - Common or Uncommon 80s Marathon Wearable
<b>Three-Quarter Marathon</b> - 31,674m - Limited Land Decoration
<b>Full-Marathon</b> - 42,195m - Fusion Serum + Entry to the Marathon Raffle to win Land + Rare Marathon Wearable
</div>
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/SportswearItemsGroups.png" alt="">
When your chicken runs in a race with a $15 Prize Pool or more, they will earn an additional 1000m.\n
Lace up your shoes and go the distance, in the Chicken Derby Marathon.`;

    await queryInterface.bulkInsert('tournaments', [{
      name: 'Chicken Derby 80s Marathon',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: null,
      groups: null,
      rules: JSON.stringify({
        points: {
          distance: true,
          bonus: {
            prizePool: 15,
            points: 1000,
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
