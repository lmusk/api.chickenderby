// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=1238561684

const nftPrizes = [
  {
    id: 326,
    name: 'Lion Mask',
    type: 'Head',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/head_lionmask.png',
    clothingId: 'HeadLionMask',
  },
  {
    id: 327,
    name: 'Lion Costume',
    type: 'Body',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/body_lionbody.png',
    clothingId: 'BodyLionCostume',
  },
  {
    id: 328,
    name: 'Lion Paws',
    type: 'Feet',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/feet_lionpaws.png',
    clothingId: 'FeetLionPaws',
  },
  {
    id: 329,
    name: 'Gorilla Mask',
    type: 'Head',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/head_gorillamask.png',
    clothingId: 'HeadGorillaMask',
  },
  {
    id: 330,
    name: 'Gorilla Costume',
    type: 'Body',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/body_gorillabody.png',
    clothingId: 'BodyGorillaCostume',
  },
  {
    id: 331,
    name: 'Gorilla Feet',
    type: 'Feet',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/feet_gorillafeet.png',
    clothingId: 'GorillaFeet',
  },
  {
    id: 332,
    name: 'Hippo Mask',
    type: 'Head',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/head_hippomask.png',
    clothingId: 'HeadHippoMask',
  },
  {
    id: 333,
    name: 'Hippo Costume',
    type: 'Body',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/body_hippobody.png',
    clothingId: 'BodyHippoCostume',
  },
  {
    id: 334,
    name: 'Hippo Feet',
    type: 'Feet',
    clothingSet: 'Jungle Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/jungle-animals/feet_hippofeet.png',
    clothingId: 'HippoFeet',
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
