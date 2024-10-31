// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=1620131900

const nftPrizes = [
  {
    id: 316,
    name: 'Renegade Cowboy\'s Hat',
    type: 'Head',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/head_renegadehat.png',
    clothingId: 'HeadRenegadeCowboyHat',
  },
  {
    id: 317,
    name: 'Renegade Cowboy\'s Poncho',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/body_renegadeponcho.png',
    clothingId: 'BodyRenegadeCowboyPoncho',
  },
  {
    id: 318,
    name: 'Stranger Cowboy\'s Boots',
    type: 'Feet',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/feet_strangerboots.png',
    clothingId: 'FeetStrangerCowboyCoots',
  },
  {
    id: 319,
    name: 'Stranger Cowboy\'s Shirt',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/body_strangershirt.png',
    clothingId: 'BodyStrangerCowobyShirt',
  },
  {
    id: 320,
    name: 'Outlaw Cowboy\'s Hat',
    type: 'Head',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/head_outlawhat.png',
    clothingId: 'HeadOutlawCowboyHat',
  },
  {
    id: 321,
    name: 'Outlaw Cowboy\'s Coat',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/body_outlawcoat.png',
    clothingId: 'BodyOutlawCowboyCoat',
  },
  {
    id: 322,
    name: 'Hero Cowboy\'s Boots',
    type: 'Feet',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/feet_heroboots.png',
    clothingId: 'FeetHeroCowboyBoots',
  },
  {
    id: 323,
    name: 'Hero Cowboy\'s Jacket',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/body_heroshirt.png',
    clothingId: 'BodyHeroCowboyJacket',
  },
  {
    id: 324,
    name: 'Golden Bullet',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-5/neck_bulletnecklace.png',
    clothingId: 'NeckGoldenBulletMedallion',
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
