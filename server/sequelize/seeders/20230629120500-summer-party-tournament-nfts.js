// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=1460851892

const nftPrizes = [
  {
    id: 256,
    name: 'Summer Party Sunglasses',
    type: 'Eyes',
    clothingSet: 'Summer Party Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/summer-party-tournament/eyes_summerpineapplesunglasses.png',
    clothingId: 'EyesPineappleSunglasses',
  },
  {
    id: 257,
    name: 'Summer Party Shirt',
    type: 'Body',
    clothingSet: 'Summer Party Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/summer-party-tournament/body_opensummershirt.png',
    clothingId: 'BodyOpenRedHawaiianShirt',
  },
  {
    id: 258,
    name: 'Summer Party Medallion',
    type: 'Neck',
    clothingSet: 'Summer Party Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/summer-party-tournament/neck_summerorangemedallion.png',
    clothingId: 'NeckSunMedallion',
  },
  {
    id: 259,
    name: 'Summer Party Sandals',
    type: 'Feet',
    clothingSet: 'Summer Party Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/summer-party-tournament/feet_summersandals.png',
    clothingId: 'FeetFlipflops',
  },
  {
    id: 260,
    name: 'Summer Party Visor',
    type: 'Head',
    clothingSet: 'Summer Party Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/summer-party-tournament/head_summersunvisor.png',
    clothingId: 'HeadGreenSunvisor',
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
