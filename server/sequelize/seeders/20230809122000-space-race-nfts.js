// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=1161997891

const nftPrizes = [
  {
    id: 283,
    name: 'Venusian Disguise',
    type: 'Head',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/head_venusiandisguise.png',
    clothingId: 'HeadVenusianAlienCap',
  },
  {
    id: 284,
    name: 'Astronaut Helmet',
    type: 'Head',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/head_astronauthelmet.png',
    clothingId: 'HeadSilverSpaceHelmet',
  },
  {
    id: 285,
    name: 'Astronaut Suit',
    type: 'Body',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/body_astronautsuit.png',
    clothingId: 'BodySilverSpaceSuit',
  },
  {
    id: 286,
    name: 'Astronaut Boots',
    type: 'Feet',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/feet_astronautboots.png',
    clothingId: 'FeetSilverSpaceBoots',
  },
  {
    id: 287,
    name: 'Gold Plated Astronaut Helmet',
    type: 'Head',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/head_goldastronauthelmet.png',
    clothingId: 'HeadGoldSpaceHelmet',
  },
  {
    id: 288,
    name: 'Gold Plated Astronaut Suit',
    type: 'Body',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/body_goldastronautsuit.png',
    clothingId: 'BodyGoldSpaceSuit',
  },
  {
    id: 289,
    name: 'Gold Plated Astronaut Boots',
    type: 'Feet',
    clothingSet: 'Space Race',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/space-race/feet_goldastronautboots.png',
    clothingId: 'FeetGoldSpaceBoots',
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
