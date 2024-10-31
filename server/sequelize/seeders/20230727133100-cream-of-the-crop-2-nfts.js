// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=171130634

const nftPrizes = [
  {
    id: 268,
    name: 'Dorking COTC Medal',
    type: 'Neck',
    clothingSet: 'Cream of the Crop 2',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cream-of-the-crop2/neck_DorkingMedal.png',
    clothingId: 'ChickenMedal_1',
  },
  {
    id: 269,
    name: 'Lakenvelder COTC Medal',
    type: 'Neck',
    clothingSet: 'Cream of the Crop 2',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cream-of-the-crop2/neck_LakenvelderMedal.png',
    clothingId: 'ChickenMedal_2',
  },
  {
    id: 270,
    name: 'Sultan COTC Medal',
    type: 'Neck',
    clothingSet: 'Cream of the Crop 2',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cream-of-the-crop2/neck_SultanMedal.png',
    clothingId: 'ChickenMedal_3',
  },
  {
    id: 271,
    name: 'Serama COTC Medal',
    type: 'Neck',
    clothingSet: 'Cream of the Crop 2',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/cream-of-the-crop2/neck_SeramaMedal.png',
    clothingId: 'ChickenMedal_4',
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
