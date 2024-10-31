/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nftPrizes = [
  {
    id: 105,
    name: 'Pilgrim Hat',
    type: 'Head',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_head_pilgrimhat.png?alt=media&token=54fb5ed6-b2b2-4036-a134-697d7817d4a1',
    clothingId: 'HeadPilgrimHat',
  },
  {
    id: 106,
    name: 'Pilgrim Doublet',
    type: 'Body',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_body_pilgrimdoublet.png?alt=media&token=b4343221-8864-4000-aa7a-d1cbf8ceece3',
    clothingId: 'BodyPilgrimDoublet',
  },
  {
    id: 107,
    name: 'Pilgrim Boots',
    type: 'Feet',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_feet_pilgrimboots.png?alt=media&token=50a30ac4-edb8-47d2-be21-73a71a43cef4',
    clothingId: 'FeetPilgrimBoots',
  },
  {
    id: 108,
    name: 'Pilgrim Coif',
    type: 'Head',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_head_pilgrimcoif.png?alt=media&token=9b058c78-20ed-4b67-8760-9c0d198fd4e1',
    clothingId: 'HeadPilgrimCoif',
  },
  {
    id: 109,
    name: 'Pilgrim Apron',
    type: 'Body',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_body_pilgrimapron.png?alt=media&token=6e08d7fc-7740-4f6d-b9fa-f026dc823b33',
    clothingId: 'BodyPilgrimApron',
  },
  {
    id: 110,
    name: 'Pilgrim Shoes',
    type: 'Feet',
    clothingSet: 'Thanksgiving Double Helpings',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fthanksgiving%2Fclothing_feet_pilgrimshoes.png?alt=media&token=f76ad6a8-f9e2-4f1b-854b-f9dcabec20b8',
    clothingId: 'FeetPilgrimShoes',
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
