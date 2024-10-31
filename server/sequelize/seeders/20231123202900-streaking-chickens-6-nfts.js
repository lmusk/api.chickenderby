// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=484381422

const nftPrizes = [
  {
    id: 342,
    name: 'Cherry Cap',
    type: 'Head',
    clothingSet: 'Streaking Chickens',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/streaking-chickens/head_cherrycap.png',
    clothingId: 'HeadCherryCap',
  },
  {
    id: 343,
    name: 'Gherkin Glasses',
    type: 'Eyes',
    clothingSet: 'Streaking Chickens',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/streaking-chickens/eyes_gherkinglasses.png',
    clothingId: 'EyesGherkinGlasses',
  },
  {
    id: 344,
    name: 'Grilled Steak',
    type: 'Body',
    clothingSet: 'Streaking Chickens',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/streaking-chickens/body_grilledsteak.png',
    clothingId: 'BodyGrilledSteak',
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
