/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=795100620

const nftPrizes = [
  {
    id: 227,
    name: 'Mutant Ape Chest',
    type: 'Body',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/body_mutantape.png',
    clothingId: 'BodyMutantApe',
  },
  {
    id: 228,
    name: 'Mutant Ape Head',
    type: 'Head',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/head_mutantape.png',
    clothingId: 'HeadMutantApe',
  },
  {
    id: 229,
    name: 'Mutant Ape Feet',
    type: 'Feet',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/feet_mutantape.png',
    clothingId: 'FeetMutantApe',
  },
  {
    id: 230,
    name: 'Mutant Runic Head',
    type: 'Head',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/head_mutantrunic.png',
    clothingId: 'HeadMutantChicken',
  },
  {
    id: 231,
    name: 'Mutant Runic Body',
    type: 'Body',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/body_mutantrunic.png',
    clothingId: 'BodyMutantChicken',
  },
  {
    id: 232,
    name: 'Mutant Runic Feet',
    type: 'Feet',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/feet_runicmutant.png',
    clothingId: 'FeetMutantChicken',
  },
  {
    id: 233,
    name: 'Mutant Heroine Hair',
    type: 'Head',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/head_mutanthero.png',
    clothingId: 'HeadMutantWig',
  },
  {
    id: 234,
    name: 'Mutant Heroine Suit',
    type: 'Body',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/body_mutanthero.png',
    clothingId: 'BodyMutantOutfit',
  },
  {
    id: 235,
    name: 'Mutant Heroine Boots',
    type: 'Feet',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/feet_mutanthero.png',
    clothingId: 'FeetMutantBoots',
  },
  {
    id: 236,
    name: 'Mutant Turtle Feet',
    type: 'Feet',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/feet_mutantturtle.png',
    clothingId: 'FeetMutantTurtle',
  },
  {
    id: 237,
    name: 'Mutant Turtle Shell',
    type: 'Body',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/body_mutantturtle.png',
    clothingId: 'BodyMutantTurtle',
  },
  {
    id: 238,
    name: 'Mutant Turtle Mask',
    type: 'Eyes',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/head_mutantturtle.png',
    clothingId: 'EyesMutantTurtle',
  },
  {
    id: 239,
    name: 'Toxic Mutant Scalp',
    type: 'Head',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/head_mutanttoxic.png',
    clothingId: 'HeadToxicMutant',
  },
  {
    id: 240,
    name: 'Toxic Mutant Body',
    type: 'Body',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/body_toxicmutant.png',
    clothingId: 'BodyToxicMutant',
  },
  {
    id: 241,
    name: 'Toxic Mutant Feet',
    type: 'Feet',
    clothingSet: 'Fusion Fest',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fusion-fest/feet_toxicmutant.png',
    clothingId: 'FeetToxicMutant',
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
