// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=1203066993

const nftPrizes = [
  {
    id: 335,
    name: 'Crushed Velvet Fuschia Hat',
    type: 'Head',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/head_pinkcrushedvelvethat.png',
    clothingId: 'HeadCrushedVelvetFuschiaHat',
  },
  {
    id: 336,
    name: 'Crushed Velvet Fuschia Bow Tie',
    type: 'Neck',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/neck_pinkcrushedvelvetbowtie.png',
    clothingId: 'NeckCrushedVelvetFuschieBowTie',
  },
  {
    id: 337,
    name: 'Crushed Velvet Fuschia Suit',
    type: 'Body',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/body_pinkcrushedvelvetsuit.png',
    clothingId: 'BodyCrushedVelvetFuschiaSuit',
  },
  {
    id: 338,
    name: 'Crushed Velvet Blue Dress',
    type: 'Body',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/body_bluecrushedvelvetdress.png',
    clothingId: 'BodyCrushedVelvetBlueDress',
  },
  {
    id: 339,
    name: 'Crushed Velvet Blue Choker',
    type: 'Neck',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/neck_bluecrushedvelvetchoker.png',
    clothingId: 'NeckCrushedVelvetBlueChoker',
  },
  {
    id: 340,
    name: 'Crushed Velvet Blue Slippers',
    type: 'Feet',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/feet_bluecrushedvelvetslippers.png',
    clothingId: 'FeetCrushedVelvetBlueSlippers',
  },
  {
    id: 341,
    name: 'Crushed Velvet Gold Hoodie',
    type: 'Body',
    clothingSet: 'Fancy',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/fancy/body_goldcrushedvelvethoodie.png',
    clothingId: 'BodyCrushedVelvetGoldHoodie',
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
