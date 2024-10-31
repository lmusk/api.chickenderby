/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nfts = [
  {
    id: 1,
    name: 'Ninety-Nine Problems - 19703',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_NinntyNineProblems.png?alt=media&token=d625caa4-0924-477c-a54b-0121e264076d',
    type: 'Trophy',
    decorationSet: 'Cream Of The Crop',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyNinetyNineProblems',
  },
  {
    id: 2,
    name: 'Thanksgiving Double Helpings - Silver Racer',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_ThanksgivingDoubleSilver.png?alt=media&token=ce354bf1-2f8c-4d60-893a-7758c3460ffb',
    type: 'Trophy',
    decorationSet: 'Thanksgiving Double Helpings',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyThanksgivingDoubleHelpingsSilver',
  },
  {
    id: 3,
    name: 'Thanksgiving Double Helpings - Gold Racer',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_ThanksgivingDoubleGold.png?alt=media&token=35775a9a-eb6d-4cd8-9ddc-640295ad1aa2',
    type: 'Trophy',
    decorationSet: 'Thanksgiving Double Helpings',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyThanksgivingDoubleHelpingsGold',
  },
  {
    id: 4,
    name: 'Streaking Chickens - Star Streaker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_StreakingChickens.png?alt=media&token=fd73e1f4-2321-4bb9-98c4-e2a1cd7a2502',
    type: 'Trophy',
    decorationSet: 'Streaking Chickens',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyStreakingChickensStarStreaker',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('decorations', nfts);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const nftIds = nfts.map((nft) => nft.id);
    await queryInterface.bulkDelete('decorations', {
      id: nftIds,
    });
  },
};
