/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=629467906

const nftPrizes = [{
  id: 66,
  name: 'Black Stars Cap',
  type: 'Head',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Head_BlackStarsCap.png?alt=media&token=218167bf-ea08-4518-a9e8-2f2f1d8e7ab1',
  clothingId: 'HeadBlackStarsCap',
}, {
  id: 67,
  name: 'Black Stars Shirt',
  type: 'Body',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_BlackStarsShirt.png?alt=media&token=ea2f50b7-6856-4b0f-86ad-ca20583125d8',
  clothingId: 'BodyBlackStarsShirt',
}, {
  id: 68,
  name: 'Black Stars Cleats',
  type: 'Feet',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_BlackStarsCleats.png?alt=media&token=7e4ea43b-298f-443b-8c14-f4957d0e31bb',
  clothingId: 'FeetBlackStarsCleats',
}, {
  id: 69,
  name: 'Blue Strikers Helmet',
  type: 'Head',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Head_BlueStrikersHelmet.png?alt=media&token=93495143-0366-4551-9c51-27658ef0918f',
  clothingId: 'HeadBlueStrikersHelmet',
}, {
  id: 70,
  name: 'Blue Strikers Shirt',
  type: 'Body',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_BlueStrikersShirt.png?alt=media&token=929dfbe8-3f86-4d89-8aff-b138ef508583',
  clothingId: 'BodyBlueStrikersShirt',
}, {
  id: 71,
  name: 'Blue Strikers Cleats',
  type: 'Feet',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_BlueStrikersCleats.png?alt=media&token=3e1e6072-d398-4fe6-81dd-7c0c265180b1',
  clothingId: 'FeetBlueStrikersCleats',
}, {
  id: 72,
  name: 'White Rockets Cap',
  type: 'Head',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Head_WhiteRocketsCap.png?alt=media&token=0f299c20-6f47-45c9-b838-e2271b4d2951',
  clothingId: 'HeadWhiteRocketsCap',
}, {
  id: 73,
  name: 'White Rockets Shirt',
  type: 'Body',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_WhiteRocketsShirt.png?alt=media&token=93f71a6b-e95b-415b-a714-88ec0deabc37',
  clothingId: 'BodyWhiteRocketsShirt',
}, {
  id: 74,
  name: 'White Rockets Cleats',
  type: 'Feet',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_WhiteRocketsCleats.png?alt=media&token=d2df3b59-e604-428a-9662-112b756440c5',
  clothingId: 'FeetWhiteRocketsCleats',
}, {
  id: 75,
  name: 'Red Avengers Cap',
  type: 'Head',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Head_RedAvengersCap.png?alt=media&token=bf783d13-deeb-4c91-90e8-c0a0f6e0255a',
  clothingId: 'HeadRedAvengersCap',
}, {
  id: 76,
  name: 'Red Avengers Shirt',
  type: 'Body',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_RedAvengersShirt.png?alt=media&token=f5d379eb-8deb-4406-b0ef-14878b5bb9d5',
  clothingId: 'BodyRedAvengersShirt',
}, {
  id: 77,
  name: 'Red Avengers Cleats',
  type: 'Feet',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_RedAvengersCleats.png?alt=media&token=a416c2f1-f2dc-4434-b968-217b1ec402ab',
  clothingId: 'FeetRedAvengersCleats',
}, {
  id: 78,
  name: 'Green Fields Helmet',
  type: 'Head',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Head_GreenFieldsHelmet.png?alt=media&token=5ba63dc1-8933-484e-ab66-5b5e41f99b87',
  clothingId: 'HeadGreenFieldsHelmet',
}, {
  id: 79,
  name: 'Green Fields Shirt',
  type: 'Body',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_GreenFieldsShirt.png?alt=media&token=6f03efa4-7049-41c3-9e1d-3ab8faf63744',
  clothingId: 'BodyGreenFieldsShirt',
}, {
  id: 80,
  name: 'Green Fields Cleats',
  type: 'Feet',
  clothingSet: 'Home Run Hitters',
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhome-run-hitters%2FClothing_Body_GreenFieldsCleats.png?alt=media&token=de0f81f7-b969-42fd-b3f9-732cdee18b25',
  clothingId: 'FeetGreenFieldsCleats',
}];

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
