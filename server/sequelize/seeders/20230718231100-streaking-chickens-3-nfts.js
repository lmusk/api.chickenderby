// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=700536082

const nftPrizes = [
  {
    id: 261,
    name: 'Streaky Bacon Glasses',
    type: 'Eyes',
    clothingSet: 'Streaking Chickens 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/streaking-chickens-3/eyes_streakybaconglasses.png',
    clothingId: 'StreakyBaconGlasses',
  },
  {
    id: 262,
    name: 'Stetson',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/streaking-chickens-3/head_stetson.png',
    clothingId: 'HatCowboy',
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
