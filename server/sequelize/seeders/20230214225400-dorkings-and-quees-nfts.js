/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=1002914460

const nftPrizes = [
  {
    id: 133,
    name: 'Sailor\'s Cap',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/clothing_head_sailorscap.png',
    clothingId: 'HeadSailorsCap',
  },
  {
    id: 154,
    name: 'King\'s Crown',
    type: 'Head',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/head_KingsCrown.png',
    clothingId: 'HeadKingCrown',
  },
  {
    id: 155,
    name: 'King\'s Beard',
    type: 'Neck',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/neck_KingsBeard.png',
    clothingId: 'NeckKingBeard',
  },
  {
    id: 156,
    name: 'King\'s Shoes',
    type: 'Feet',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/feet_KingsBoots.png',
    clothingId: 'FeetKingBoots',
  },
  {
    id: 157,
    name: 'Queen\'s Crown',
    type: 'Head',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/head_QueensCrown.png',
    clothingId: 'HeadQueenCrown',
  },
  {
    id: 158,
    name: 'Queen\'s Gown',
    type: 'Body',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/body_QueensGown.png',
    clothingId: 'BodyQueenGown',
  },
  {
    id: 159,
    name: 'Queen\'s Shoes',
    type: 'Feet',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/feet_QueensShoes.png',
    clothingId: 'FeetQueenShoes',
  },
  {
    id: 160,
    name: 'Princess\'s Tiara',
    type: 'Head',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/head_PrincessTiara.png',
    clothingId: 'HeadTiara',
  },
  {
    id: 161,
    name: 'Princess\'s Dress',
    type: 'Body',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/body_PrincessDress.png',
    clothingId: 'BodyPrincessDress',
  },
  {
    id: 162,
    name: 'Princess\'s Necklace',
    type: 'Neck',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/neck_PrincessNecklace.png',
    clothingId: 'NeckNecklace',
  },
  {
    id: 163,
    name: 'Prince\'s Robe',
    type: 'Neck',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/neck_PrincesRobe.png',
    clothingId: 'NeckPrinceRobe',
  },
  {
    id: 164,
    name: 'Prince\'s Reading Aides',
    type: 'Eyes',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/eyes_PrincesGlasses.png',
    clothingId: 'GlassesMedieval',
  },
  {
    id: 165,
    name: 'Prince\'s Doublet',
    type: 'Body',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/body_PrincesSuit.png',
    clothingId: 'BodyPrinceSuit',
  },
  {
    id: 166,
    name: 'Knight\'s Helm',
    type: 'Head',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/head_KnightsHelm.png',
    clothingId: 'HeadHelmet',
  },
  {
    id: 167,
    name: 'Knight\'s Breastplate',
    type: 'Body',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/body_KinghtsBreastplate.png',
    clothingId: 'BodyKnightArmor',
  },
  {
    id: 168,
    name: 'Knight\'s Sabatons',
    type: 'Feet',
    clothingSet: 'Dorkings And Queens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/dorkings-and-queens/feet_KinghtsSabaton.png',
    clothingId: 'FeetKnight\'s Armor',
  },
  {
    id: 169,
    name: 'Pantomime Donkey Body',
    type: 'Body',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/body_DonkeySuit.png',
    clothingId: 'BodyPantomimeDonkeyBody',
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
