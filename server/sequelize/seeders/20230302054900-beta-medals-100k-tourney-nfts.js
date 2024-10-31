/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=1006186259

const nftPrizes = [
  {
    id: 140,
    name: 'Copper BETA Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_copperbetamedal.png',
    clothingId: 'CopperBETAMedal',
  },
  {
    id: 141,
    name: 'Copper CHICK Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_copperchickenmedal.png',
    clothingId: 'CopperCHICKMedal',
  },
  {
    id: 170,
    name: 'Gold BETA Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_goldbetamedal.png',
    clothingId: 'GoldBETAMedal',
  },
  {
    id: 171,
    name: 'Gold CHICK Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_goldchickmedal.png',
    clothingId: 'GoldCHICKMedal',
  },
  {
    id: 172,
    name: 'Palladium BETA Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_palladiumbetamedal.png',
    clothingId: 'PalladiumBETAMedal',
  },
  {
    id: 173,
    name: 'Palladium CHICK Medal',
    type: 'Neck',
    clothingSet: 'Early Adopters',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/chick-beta-medals2/neck_palladiumchickmedal.png',
    clothingId: 'PalladiumCHICKMedal',
  },
  {
    id: 174,
    name: '100K Tournament Gold Medal',
    type: 'Neck',
    clothingSet: '100K Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/100k-tournament/neck_100k_goldmedal.png',
    clothingId: 'Neck100kGoldMedal',
  },
  {
    id: 175,
    name: '100K Tournament Silver Medal',
    type: 'Neck',
    clothingSet: '100K Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/100k-tournament/neck_100k_silvermedal.png',
    clothingId: 'Neck100kSIlverMedal',
  },
  {
    id: 176,
    name: '100K Tournament Bronze Medal',
    type: 'Neck',
    clothingSet: '100K Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/100k-tournament/neck_100k_bronzemedal.png',
    clothingId: 'Neck100kBronzeMedal',
  },
  {
    id: 177,
    name: '100K Tournament Runnerup Medal',
    type: 'Neck',
    clothingSet: '100K Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/100k-tournament/neck_100k_runnerupmedal.png',
    clothingId: 'Neck100kRunnerupMedal',
  },
  {
    id: 178,
    name: 'Cluckulus Headset',
    type: 'Eyes',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/eyes_CluckulusHeadset.png',
    clothingId: 'EyesCluckulusHeadset',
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
