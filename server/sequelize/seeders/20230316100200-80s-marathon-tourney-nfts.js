/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=822561276

const nftPrizes = [
  {
    id: 179,
    name: 'Radical Shades',
    type: 'Eyes',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/eyes_vintageshades.png',
    clothingId: 'EyesVintageShades',
  },
  {
    id: 180,
    name: 'Radical Windbreaker',
    type: 'Body',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/body_purplegreenwindbreaker.png',
    clothingId: 'BodyPurpleGreenWindbreaker',
  },
  {
    id: 181,
    name: 'Radical High Tops',
    type: 'Feet',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/feet_purplehightops.png',
    clothingId: 'FeetPurpleHighTops',
  },
  {
    id: 182,
    name: 'Gnarly Sweatband',
    type: 'Head',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/head_orangesweatband.png',
    clothingId: 'HeadOrangeSweatband',
  },
  {
    id: 183,
    name: 'Gnarly Sportsbra',
    type: 'Body',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/body_orangesportsbra.png',
    clothingId: 'BodyOrangeSportsbra',
  },
  {
    id: 184,
    name: 'Gnarly High Tops',
    type: 'Feet',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/feet_orangehightops.png',
    clothingId: 'FeetOrangeHighTops',
  },
  {
    id: 185,
    name: 'Chill Sweatband',
    type: 'Head',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/head_whitesweatband.png',
    clothingId: 'HeadWhiteSweatband',
  },
  {
    id: 186,
    name: 'Chill Leotard',
    type: 'Body',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/body_blueleotard.png',
    clothingId: 'BodyBlueWhiteLeotard',
  },
  {
    id: 187,
    name: 'Chill High Tops',
    type: 'Feet',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/feet_whitehightops.png',
    clothingId: 'FeetWhiteHighTops',
  },
  {
    id: 188,
    name: 'Red Walkman',
    type: 'Head',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/head_walkman.png',
    clothingId: 'HeadPinkWalkman',
  },
  {
    id: 189,
    name: 'Sports Towel',
    type: 'Neck',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/neck_sportstowel.png',
    clothingId: 'NeckSportsTowel',
  },
  {
    id: 190,
    name: 'Lilac Legwarmers',
    type: 'Feet',
    clothingSet: '80s Marathon',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/80s-marathon/legs_purplelegwarmers.png',
    clothingId: 'FeetPinkLegwarmers',
  },
  {
    id: 191,
    name: 'Yellow Crocs',
    type: 'Feet',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/feet_yellow_crocs.png',
    clothingId: 'FeetYellowCrocs',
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
