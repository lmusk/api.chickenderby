/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=1002914460

const nftPrizes = [
  {
    id: 167,
    clothingId: 'BodyKnightsBreastplate',
    newClothingId: 'BodyKnightsBreastplace',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      for (const nft of nftPrizes) {
        await queryInterface.bulkUpdate('clothings', {
          clothingId: nft.newClothingId,
        }, {
          id: nft.id,
        }, {
          transaction: t,
        });
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      for (const nft of nftPrizes) {
        await queryInterface.bulkUpdate('clothings', {
          clothingId: nft.clothingId,
        }, {
          id: nft.id,
        }, {
          transaction: t,
        });
      }
    });
  },
};
