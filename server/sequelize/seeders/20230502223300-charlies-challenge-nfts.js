/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=877615040

const nftPrizes = [
  {
    id: 210,
    name: 'Arctic Camouflage',
    type: 'Body',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/body_arcticcamouflage.png',
    clothingId: 'BodyArcticCamouflage',
  },
  {
    id: 211,
    name: 'Arctic Glasses',
    type: 'Eyes',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/eyes_arcticglasses.png',
    clothingId: 'EyesArcticGlasses',
  },
  {
    id: 212,
    name: 'Arctic Hat',
    type: 'Head',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/head_arctichat.png',
    clothingId: 'HeadArcticHat',
  },
  {
    id: 213,
    name: 'Arctic Boots',
    type: 'Feet',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/feet_arcticboots.png',
    clothingId: 'FeetSnowBoots',
  },
  {
    id: 214,
    name: 'Mountain Boots',
    type: 'Feet',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/feet_mountainboots.png',
    clothingId: 'FeetMountainShoes',
  },
  {
    id: 215,
    name: 'Mountain Camouflage',
    type: 'Body',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/body_mountaincamouflage.png',
    clothingId: 'BodyMountainCamouflage',
  },
  {
    id: 216,
    name: 'Mountain Cap',
    type: 'Head',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/head_mountaincap.png',
    clothingId: 'HeadMountainCap',
  },
  {
    id: 217,
    name: 'Mountain Pack',
    type: 'Neck',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/neck_mountainpack.png',
    clothingId: 'NeckMountainPack',
  },
  {
    id: 218,
    name: 'Desert Camouflage',
    type: 'Body',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/body_desertcamouflage.png',
    clothingId: 'BodyDesertCamouflage',
  },
  {
    id: 219,
    name: 'Desert Hat',
    type: 'Head',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/head_deserthat.png',
    clothingId: 'HeadDesertHat',
  },
  {
    id: 220,
    name: 'Desert Boots',
    type: 'Feet',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/feet_desertboots.png',
    clothingId: 'FeetDesertBoots',
  },
  {
    id: 221,
    name: 'Corporal Dress Shoes',
    type: 'Feet',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/feet_corporaldressshoes.png',
    clothingId: 'FeetCorporalDressShoes',
  },
  {
    id: 222,
    name: 'Corporal Dress Coat',
    type: 'Body',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/body_corporaldresscoat.png',
    clothingId: 'BodyCorporalDressCoat',
  },
  {
    id: 223,
    name: 'Corporal Dress Beret',
    type: 'Head',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/head_coporaldressberet.png',
    clothingId: 'HeadCorporalDressBeret',
  },
  {
    id: 224,
    name: 'Steel Dog Tags',
    type: 'Neck',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/neck_dogtags.png',
    clothingId: 'NeckDogTags',
  },
  {
    id: 225,
    name: 'Gold Star Dog Tags',
    type: 'Neck',
    clothingSet: 'Charlie\'s Challenges',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/charlies-challenges/neck_stardogtags.png',
    clothingId: 'NeckGoldStarDogTags',
  },
  {
    id: 226,
    name: 'Pantomime Donkey Legs',
    type: 'Feet',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/feet_DonkeyLegs.png',
    clothingId: 'FeetDonkeyLegs',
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
