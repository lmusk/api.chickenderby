// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=301696208

const nftPrizes = [
  {
    id: 272,
    name: 'Bawkers SP Jacket',
    type: 'Body',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/body_bawkersspshirt.png',
    clothingId: 'BodyBawkersSPShirt',
  },
  {
    id: 273,
    name: 'Bawkers SP Top Hat',
    type: 'Head',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/head_bawkerssphat.png',
    clothingId: 'HeadBawkersSPHat',
  },
  {
    id: 274,
    name: 'Gallus Gallus SP Timer',
    type: 'Neck',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/neck_gallusgalluscharm.png',
    clothingId: 'NeckGallusGallusSPChain',
  },
  {
    id: 275,
    name: 'Gallus Gallus SP Top Hat',
    type: 'Head',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/head_gallusgallussphat.png',
    clothingId: 'HeadGallusGallusSPHat',
  },
  {
    id: 276,
    name: 'Lucky Cluckers SP Top Hat',
    type: 'Head',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/head_luckycluckerssphat.png',
    clothingId: 'HeadLuckyCluckersSPHat',
  },
  {
    id: 277,
    name: 'Lucky Cluckers SP Widget',
    type: 'Neck',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/neck_luckycluckerscharm.png',
    clothingId: 'NeckLuckyCluckersSPChain',
  },
  {
    id: 278,
    name: 'Powered Poultry SP Jacket',
    type: 'Body',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/body_poweredpoultryspshirt.png',
    clothingId: 'BodyPoweredPoultrySPShirt',
  },
  {
    id: 279,
    name: 'Powered Poultry SP Eyeglass',
    type: 'Eyes',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/eyes_poweredpoultryeyeglass.png',
    clothingId: 'EyesPoweredPoultrySPEyeglass',
  },
  {
    id: 280,
    name: 'Twenty-five Hundred Glasses',
    type: 'Eyes',
    clothingSet: 'Team Tournament 3',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-3/eyes_2500glasses.png',
    clothingId: 'EyesLuckyCluckersSPGlasses',
  },
  {
    id: 281,
    name: 'Rock Trilby',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/giveaway/head_rocktrilby.png',
    clothingId: 'Rock_Hat',
  },
  {
    id: 282,
    name: 'Snow Trilby',
    type: 'Head',
    clothingSet: 'Giveaway',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/giveaway/head_IceTrilby.png',
    clothingId: 'Winter_Hat',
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
