/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=180270257

const nftPrizes = [
  {
    id: 255,
    name: 'Ruby Stilettos',
    type: 'Feet',
    clothingSet: 'Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/home-run-hitters-2/feet_rubystilettos.png',
    clothingId: 'FeetRedStilettos',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.bulkInsert('clothings', nftPrizes);
    } catch (err) {
      console.log('err', err);
      throw err;
    }
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const clothingIds = nftPrizes.map((clothing) => clothing.id);
    await queryInterface.bulkDelete('clothings', {
      id: clothingIds,
    });
  },
};
