// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=1777900394

const nftPrizes = [
  {
    id: 300,
    name: 'Great White Shark Constume',
    type: 'Body',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/Body_SharkSkin.png',
    clothingId: 'BodyGreatWhiteShark',
  },
  {
    id: 301,
    name: 'Great White Shark Mask',
    type: 'Head',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/head_sharkmask.png',
    clothingId: 'HeadGreatWhiteSharkHat',
  },
  {
    id: 302,
    name: 'Killer Whale Costume',
    type: 'Body',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/body_KillerWhaleSkin.png',
    clothingId: 'BodyKillerWhale',
  },
  {
    id: 303,
    name: 'Killer Whale Mask',
    type: 'Head',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/head_killerwhalemask.png',
    clothingId: 'HeadKillerWhaleHat',
  },
  {
    id: 304,
    name: 'Narhwal Costume',
    type: 'Body',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/body_NarwhalSkin.png',
    clothingId: 'BodyNarhwal',
  },
  {
    id: 305,
    name: 'Narhwal Mask',
    type: 'Head',
    clothingSet: 'Aquatic Animals',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/aquatic-animals/head_narwalmask.png',
    clothingId: 'HeadNarhwalHat',
  },
  {
    id: 306,
    name: 'Grass Trilby',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/giveaway/HeadGrass_Hat.png',
    clothingId: 'Grass_Hat',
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
