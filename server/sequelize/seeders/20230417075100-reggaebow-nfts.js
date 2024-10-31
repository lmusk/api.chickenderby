/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=661028332

const nftPrizes = [
  {
    id: 202,
    name: 'Reggae Pendent',
    type: 'Neck',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/neck_reggaependent.png',
    clothingId: 'NeckWeedPendent',
  },
  {
    id: 203,
    name: 'Reggae Shades',
    type: 'Eyes',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/eyes_reggaedarkers.png',
    clothingId: 'EyesRastaSunglasses',
  },
  {
    id: 204,
    name: 'Reggae Dreds',
    type: 'Head',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/head_reggaetam.png',
    clothingId: 'HeadRastaDreadlocks',
  },
  {
    id: 205,
    name: 'Reggae Headscarf',
    type: 'Head',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/head_reggaeheadwrap.png',
    clothingId: 'HeadRastaHeadscarf',
  },
  {
    id: 206,
    name: 'Reggae Baja',
    type: 'Body',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/body_reggaebaja.png',
    clothingId: 'BodyRastaBaja',
  },
  {
    id: 207,
    name: 'Reggae Dress',
    type: 'Body',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/body_reggaedress.png',
    clothingId: 'BodyRastaDress',
  },
  {
    id: 208,
    name: 'Reggae Trainers',
    type: 'Feet',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/feet_reggaetrainers.png',
    clothingId: 'FeetRastaTrainers',
  },
  {
    id: 209,
    name: 'Reggae Sandals',
    type: 'Feet',
    clothingSet: 'Reggaebow',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/reggaebow/feet_reggaesandals.png',
    clothingId: 'FeetRastaSandals',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('clothings', nftPrizes);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const clothingIds = nftPrizes.map((clothing) => clothing.id);
    await queryInterface.bulkDelete('clothings', {
      id: clothingIds,
    });
  },
};
