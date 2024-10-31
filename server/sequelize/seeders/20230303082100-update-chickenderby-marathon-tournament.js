'use strict';

const tournamentUrl = 'chickenderby-80s-marathon';

module.exports = {
  async up (queryInterface, Sequelize) {
    const description = `Your chickens are good in a sprint, but how are they over long distance? We're about to find out as you race your chicken to do the 26.1 Miles (42,195 meters) required to complete the 80s Marathon.\n
    From <%= startAt %> to <%= endAt %>, the distance of each paid entry race ran by your chicken will be cumulatively added together. At the end you'll win a prize depending on how far your chicken has got.\n
    <div style="text-align:left;width:fit-content;margin:auto">
    <b>Quarter-Marathon</b> - 10,549m - Entry to the 80s Marathon Raffle to win a Chicken or 1 of 5 Chicken Derby Skatedecks
    <b>Half-Marathon</b> - 21,098m - Common or Uncommon 80s Marathon Wearable
    <b>Three-Quarter Marathon</b> - 31,674m - Chicken Derby Fingerboard (first 25 achievers only) + Limited Land Decoration
    <b>Full-Marathon</b> - 42,195m - Fusion Serum + Entry to the Marathon Raffle to win Land + Rare Marathon Wearable
    </div>
    The Top 5 farthest running chickens will each win a Chicken Derby Skatedeck. Skatedecks and fingerboards are shipped from the Netherlands and may incur custom fees or taxes. Max 1 skatedeck per player.\n
    <img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/SportswearItemsGroups.png" alt="">
    When your chicken runs in a race with a $15 Prize Pool or more, they will earn an additional 1000m.\n
    Lace up your shoes and go the distance, in the Chicken Derby Marathon.`;

    await queryInterface.bulkUpdate('tournaments', {
      description,
    }, { url: tournamentUrl });
  },

  async down (queryInterface, Sequelize) {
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

    await queryInterface.bulkUpdate('tournaments', {
      description,
    }, { url: tournamentUrl });
  },
};
