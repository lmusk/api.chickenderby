/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nftPrizes = [
  {
    id: 111,
    name: 'Streaky Bacon Hat',
    type: 'Head',
    clothingSet: 'Streaking Chickens',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2Fclothing_head_streakyBaconHat.png?alt=media&token=60c1135d-8f5a-4e3f-9b9e-d9c4b845b943',
    clothingId: 'HeadStreakyBaconHat',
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
