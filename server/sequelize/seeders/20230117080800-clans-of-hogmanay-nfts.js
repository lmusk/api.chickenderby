/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=613144599

const nftPrizes = [
  {
    id: 118,
    name: 'Stonehaven Glengarry',
    type: 'Head',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/head_stonehaven_glengarry.png',
    clothingId: 'HeadStonehavenGlengarry',
  },
  {
    id: 119,
    name: 'Stonehaven Kilt',
    type: 'Body',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/body_stonehaven_kilt.png',
    clothingId: 'BodyStonehavenKilt',
  },
  {
    id: 120,
    name: 'Stonehaven Shoes',
    type: 'Feet',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/feet_stonehaven_shoes.png',
    clothingId: 'FeetStonehavenShoes',
  },
  {
    id: 121,
    name: 'Rosewell Bearskin',
    type: 'Head',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/head_rosewell_bearskin.png',
    clothingId: 'HeadRosewellBearskin',
  },
  {
    id: 122,
    name: 'Rosewell Kilt',
    type: 'Body',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/body_rosewell_kilt.png',
    clothingId: 'BodyRosewellKilt',
  },
  {
    id: 123,
    name: 'Rosewell Shoes',
    type: 'Feet',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/feet_rosewell_shoes.png',
    clothingId: 'FeetRosewellShoes',
  },
  {
    id: 124,
    name: 'Lochmaben Glengarry',
    type: 'Head',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/head_lochmaben_glengarry.png',
    clothingId: 'HeadLochmabenGlengarry',
  },
  {
    id: 125,
    name: 'Lochmaben Kilt',
    type: 'Body',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/body_lochmaben_kilt.png',
    clothingId: 'BodyLochmabenKilt',
  },
  {
    id: 126,
    name: 'Lochmaben Shoes',
    type: 'Feet',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/feet_lochmaben_shoes.png',
    clothingId: 'FeetLochmabenShoes',
  },
  {
    id: 127,
    name: 'Modern Glengarry',
    type: 'Head',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/head_modern_glengarry.png',
    clothingId: 'HeadModernGlengarry',
  },
  {
    id: 128,
    name: 'Modern Kilt',
    type: 'Body',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/body_modern_kilt.png',
    clothingId: 'BodyModernKilt',
  },
  {
    id: 129,
    name: 'Modern Shoes',
    type: 'Feet',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/feet_modern_shoes.png',
    clothingId: 'FeetModernShoes',
  },
  {
    id: 130,
    name: 'Mayfield Bearskin',
    type: 'Head',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/head_mayfield_bearskin.png',
    clothingId: 'HeadMayfieldBearskin',
  },
  {
    id: 131,
    name: 'Mayfield Kilt',
    type: 'Body',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/body_mayfield_kilt.png',
    clothingId: 'BodyMayfieldKilt',
  },
  {
    id: 132,
    name: 'Mayfield Shoes',
    type: 'Feet',
    clothingSet: 'Clans Of Hogmanay',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/clans-of-hogmanay/feet_mayfield_shoes.png',
    clothingId: 'FeetMayfieldShoes',
  },
  {
    id: 135,
    name: 'Star Glasses',
    type: 'Eyes',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/eyes_star_glasses.png',
    clothingId: 'EyesStarGlasses',
  },
  {
    id: 139,
    name: 'Pantomime Donkey Mask',
    type: 'Head',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/head_pantomime_donkey_mask.png',
    clothingId: 'HeadPantomimeDonkeyMask',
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
