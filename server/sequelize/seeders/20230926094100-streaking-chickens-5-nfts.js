// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=480444689

const nftPrizes = [
  {
    id: 314,
    name: 'Streaky Bacon Dress',
    type: 'Body',
    clothingSet: 'Streaking Chickens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/streaking-chickens-5/body_streakybacondress.png',
    clothingId: 'BodyStreakyBaconDress',
  },
  {
    id: 315,
    name: 'Streaky Bacon Suit',
    type: 'Body',
    clothingSet: 'Streaking Chickens',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/streaking-chickens-5/body_streakybaconshirt.png',
    clothingId: 'BodyStreakyBaconSuit',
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
