/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=79957166

const nftPrizes = [
  {
    id: 134,
    name: 'Red Scarf',
    type: 'Neck',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/giveaway/clothing_nec_redscarf.png',
    clothingId: 'NeckRedScarf',
  },
  {
    id: 242,
    name: 'Bawkers Shirt',
    type: 'Body',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/body_bawkersshirt.png',
    clothingId: 'BodyBawkersShirt',
  },
  {
    id: 243,
    name: 'Bawkers Shades',
    type: 'Eyes',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/eyes_bawkersshades.png',
    clothingId: 'EyesBawkersShades',
  },
  {
    id: 244,
    name: 'Bawkers Headscarf',
    type: 'Head',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/head_bawkersheadscarf.png',
    clothingId: 'HeadBawkersHeadscarf',
  },
  {
    id: 245,
    name: 'Eggomaniacs Shirt',
    type: 'Body',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/body_eggomaniacsshirt.png',
    clothingId: 'BodyEggomaniacsHoodie',
  },
  {
    id: 246,
    name: 'Eggomaniacs Hat',
    type: 'Head',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/egg_eggomaniacegghead.png',
    clothingId: 'HeadEggomaniacsHat',
  },
  {
    id: 247,
    name: 'Eggomaniacs Glasses',
    type: 'Eyes',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/eyes_eggomaniacsglasses.png',
    clothingId: 'EyesEggomaniacsGlasses',
  },
  {
    id: 248,
    name: 'Fastbeaks Shirt',
    type: 'Body',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/body_fastbeaksshirt.png',
    clothingId: 'BodyFastbeaksShirt',
  },
  {
    id: 249,
    name: 'Fastbeaks Cap',
    type: 'Head',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/head_fastbeakscap.png',
    clothingId: 'HeadFastbeaksCap',
  },
  {
    id: 250,
    name: 'Fastbeaks Scarf',
    type: 'Neck',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/neck_fastbeaksscarf.png',
    clothingId: 'NeckFastbeaksScarf',
  },
  {
    id: 251,
    name: 'Winged Warriors Shirt',
    type: 'Body',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/body_wingedwarriorsshirt.png',
    clothingId: 'BodyWingedWarriorsJacket',
  },
  {
    id: 252,
    name: 'Winged Warriors Helmet',
    type: 'Head',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/head_wingwarriorshelmet.png',
    clothingId: 'HeadWingedWarriorsCap',
  },
  {
    id: 253,
    name: 'Winged Warriors Scarf',
    type: 'Neck',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/neck_wingedwarriorsscarf.png',
    clothingId: 'NeckWingedWarriorsScarf',
  },
  {
    id: 254,
    name: 'Beer Hat',
    type: 'Head',
    clothingSet: 'Sportsfans Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-2/head_beerhat.png',
    clothingId: 'HatDrink',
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
