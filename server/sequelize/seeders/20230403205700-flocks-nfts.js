/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=265151079

const nftPrizes = [
  {
    id: 192,
    name: 'Lucky Cluckers Ribbon',
    type: 'Head',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/head_luckycluckersribbon.png',
    clothingId: 'LuckyCluckersCheerleaderRibbon',
  },
  {
    id: 193,
    name: 'Bawkers Ribbon',
    type: 'Head',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/head_bawkersribbon.png',
    clothingId: 'BawkersCheerleaderRibbon',
  },
  {
    id: 194,
    name: 'Eggomaniacs Ribbon',
    type: 'Head',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/head_eggomaniacsribbon.png',
    clothingId: 'EggomaniacsCheerleaderRibbon',
  },
  {
    id: 195,
    name: 'Clickity Chicks Ribbon',
    type: 'Head',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/head_clickitychicksribbon.png',
    clothingId: 'ClickityChicksCheerleaderRibbon',
  },
  {
    id: 196,
    name: 'Lucky Cluckers Cheerleader Uniform',
    type: 'Body',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/body_luckycluckersoutfit.png',
    clothingId: 'LuckyCluckersCheerleaderDress',
  },
  {
    id: 197,
    name: 'Bawkers Cheerleader Uniform',
    type: 'Body',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/body_bawkersoutfit.png',
    clothingId: 'BawkersCheerleaderDress',
  },
  {
    id: 198,
    name: 'Eggomaniacs Cheerleader Uniform',
    type: 'Body',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/body_eggomaniacsoutfit.png',
    clothingId: 'EggomaniacsCheerleaderDress',
  },
  {
    id: 199,
    name: 'Clickity Chicks Cheerleader Uniform',
    type: 'Body',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/body_clickitychicksoutfit.png',
    clothingId: 'ClickityChicksCheerleaderDress',
  },
  {
    id: 200,
    name: 'Pom Pom Medal',
    type: 'Neck',
    clothingSet: 'Cheerleader Charge',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cheerleader-charge/neck_cheerleaderchargemedak.png',
    clothingId: 'NeckCheerleaderChargeMedal',
  },
  {
    id: 201,
    name: 'Neck Harmonica',
    type: 'Neck',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/neck_harmonica.png',
    clothingId: 'NeckHarmonica',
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
