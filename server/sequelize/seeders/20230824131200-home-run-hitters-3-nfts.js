// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=953536990

const nftPrizes = [
  {
    id: 291,
    name: 'Track Trilby',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/giveaway/head_tracktrilby.png',
    clothingId: 'Trackt_Hat',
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
