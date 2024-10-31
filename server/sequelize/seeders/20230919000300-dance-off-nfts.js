// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=221400153

const nftPrizes = [
  {
    id: 307,
    name: 'Pink Tutu',
    type: 'Body',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/body_tutupink.png',
    clothingId: 'BodyPinkTutu',
  },
  {
    id: 308,
    name: 'Hydrangea Dance Dress',
    type: 'Body',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/body_greendancingdress.png',
    clothingId: 'BodyGreenDanceDress',
  },
  {
    id: 309,
    name: 'Long Ginger Wig',
    type: 'Head',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/head_redwig.png',
    clothingId: 'HeadCurlyRedHair',
  },
  {
    id: 310,
    name: 'Hydrangea Necklace',
    type: 'Neck',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/neck_greenbeadednecklace.png',
    clothingId: 'NeckGreenBeadedNecklace',
  },
  {
    id: 311,
    name: 'Blonde Ponytail Wig',
    type: 'Head',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/head_blondewig.png',
    clothingId: 'HeadBlondePonytail',
  },
  {
    id: 312,
    name: 'Violet Ballroom Dress',
    type: 'Body',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/body_purpledancingdress.png',
    clothingId: 'BodyPurpleBallroomDress',
  },
  {
    id: 313,
    name: 'Violet Dance Shoes',
    type: 'Feet',
    clothingSet: 'Sportswear',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/sports-wear/feet_purpledanceshoes.png',
    clothingId: 'FeetPurpleDanceShoes',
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
