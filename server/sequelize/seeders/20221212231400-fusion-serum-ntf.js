/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nfts = [
  {
    id: 1,
    name: 'Fusion Serum',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/fusion%2Ffusion-serum.png?alt=media&token=4b77f625-b956-4e99-a4f4-b3bb5b7ae8b2',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('serums', nfts);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const serumIds = nfts.map((serum) => serum.id);
    await queryInterface.bulkDelete('serums', {
      id: serumIds,
    });
  },
};
