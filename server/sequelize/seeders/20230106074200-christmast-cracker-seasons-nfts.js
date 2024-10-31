/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=819068226

const nftPrizes = [
  {
    id: 112,
    name: 'Santa Hat',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_head_santahat.png?alt=media&token=016f453e-793b-4e8e-82e7-a3c8c2112b1d',
    clothingId: 'HeadSantaHat',
  },
  {
    id: 113,
    name: 'Santa Beard',
    type: 'Neck',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_neck_santabeard.png?alt=media&token=7cdcff9e-c12c-4739-847d-e1527ac15e67',
    clothingId: 'NeckSantaBeard',
  },
  {
    id: 114,
    name: 'Santa Coat',
    type: 'Body',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_body_santacoat.png?alt=media&token=45777585-e0b2-478e-b7d9-78947ee983ee',
    clothingId: 'BodySantaCoat',
  },
  {
    id: 115,
    name: 'Santa Reading Glasses',
    type: 'Eyes',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_eyes_santaglasses.png?alt=media&token=935b7c48-9f09-4997-ad75-57b9e94315c1',
    clothingId: 'EyesSantaGlasses',
  },
  {
    id: 116,
    name: 'Santa Boots',
    type: 'Feet',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_body_santaboots.png?alt=media&token=508a5507-183c-4d76-8f1e-dd13860e44ae',
    clothingId: 'FeetSantaBoots',
  },
  {
    id: 117,
    name: 'Reindeer Antlers',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fchristmas-cracker%2Fclothing_head_reindeerAntlers.png?alt=media&token=8b28e4cc-7887-4018-b4aa-c5363c426b68',
    clothingId: 'HeadReindeerAntlers',
  },
  {
    id: 136,
    name: 'Cool Leather Jacket',
    type: 'Body',
    clothingSet: 'Seasons',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fseasons%2Fbody_cool_leather_jacket.png?alt=media&token=3c93e9c9-ceb3-4ace-85d1-72f67a9eb5cb',
    clothingId: 'BodyCoolLeatherJacket',
  },
  {
    id: 137,
    name: 'Heart Diamond',
    type: 'Neck',
    clothingSet: 'Seasons',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fseasons%2Fneck_heart_diamond.png?alt=media&token=9ff51a8b-3223-4d47-a6fe-4af0f6c9a20d',
    clothingId: 'NeckHeartDiamond',
  },
  {
    id: 138,
    name: 'Blonde Anime Wig',
    type: 'Head',
    clothingSet: 'Seasons',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fseasons%2Fhead_blonde_anime_wig.png?alt=media&token=78bc8bcc-7e47-482e-8336-6157e9509619',
    clothingId: 'HeadBlondeAnimeWig',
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
