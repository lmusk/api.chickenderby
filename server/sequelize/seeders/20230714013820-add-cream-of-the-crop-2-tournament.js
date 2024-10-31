const moment = require('moment-timezone');

const tournamentUrl = 'cream-of-the-crop-2';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';
    const startAt = moment.utc(isProduction ? '2023-07-19' : '2023-07-13').startOf('day');
    const endAt = moment.utc(isProduction ? '2023-07-24' : '2023-07-18').endOf('day');

    const description = `In the Cream Of The Crop tournament we see which chicken is the best of its Heritage & Perfection combination.\n
From <%= startAt %> to <%= endAt %>, each time your chicken beats another chicken of the same Heritage, it’ll score 1 point. Beat a chicken of the same Perfection to also score 1 point. Your chicken will also get 1 bonus point, if it beats a chicken that is of both the same Heritage & Perfection, earning 3 points in total.\n
Each chicken’s best 30 races (highest scoring) out of their first 60 races ran during the tournament are counted.\n
<b>Prizes</b>\n
Each chicken that ranks top in their Heritage & Perfection combination (44 in total), will win a limited Heritage Medal, matching their Heritage.
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/HeritageMedals.png" alt="">
The 5 highest scoring chickens during the tournament will win the following prizes.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - 35% Prize Fund Share
<b>2nd</b> - 20% Prize Fund Share
<b>3rd</b> - 10% Prize Fund Share
<b>4th</b> - 5% Prize Fund Share
<b>5th</b> - 5% Prize Fund Share</div>
The Prize Fund is made of 50% of the rake collected from all races during the tournament.\n
All chickens that score at least 50 points come the end of the tournament, will be entered into a raffle for the following prizes. Each chicken gets 1 entry for every 50 points they score.\n
<div style="text-align:left;width:fit-content;margin:auto">5 x 5% Prize Fund Share
5 x 2 Fusion Serum
5 x Set of Limited Heritage Medals
5 x Set of 3 Common Wearables</div>
Happy Racing 🏁`;
    await queryInterface.bulkInsert('tournaments', [{
      name: 'Cream Of The Crop 2',
      discordUrl: 'http://discord.gg/chicken-derby',
      startAt: startAt.toDate(),
      endAt: endAt.toDate(),
      maxRaces: 60,
      groups: JSON.stringify(['heritage', 'perfection']),
      rules: JSON.stringify({
        points: {
          beats: ['heritage', 'perfection'],
          bestRaces: 30,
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
