/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nftPrizes = [
  {
    id: 81,
    name: 'Monster Scalp',
    type: 'Head',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_head_monsterhead.png?alt=media&token=3cd40f51-70a4-4bc5-bfc2-86e2171dbfc1',
    clothingId: 'HeadMonsterScalp',
  },
  {
    id: 82,
    name: 'Monster Coat',
    type: 'Body',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_body_monstercoat.png?alt=media&token=7a479253-2f46-4440-8a5c-cc34e77942a2',
    clothingId: 'BodyMonsterCoat',
  },
  {
    id: 83,
    name: 'Monster Feet',
    type: 'Feet',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_feet_monsterfeet.png?alt=media&token=cec60cb3-ecba-4d9a-829e-121cc4620ca3',
    clothingId: 'FeetMonsterFeet',
  },
  {
    id: 84,
    name: 'Witch\'s Hat',
    type: 'Head',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_head_witchshat.png?alt=media&token=ab7d86bf-a041-4785-a65c-99d4918ca46b',
    clothingId: 'HeadWitch\'sHat',
  },
  {
    id: 85,
    name: 'Witch\'s Cloak',
    type: 'Body',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_body_witchscloak.png?alt=media&token=ce16f08f-0bd7-4e16-a4a6-a287eeeaf074',
    clothingId: 'BodyWitch\'sCloak',
  },
  {
    id: 86,
    name: 'Witch\'s Spectacles',
    type: 'Eyes',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_eyes_witchsspectacles.png?alt=media&token=8caed38c-41ce-400f-93be-5e3e51aee74e',
    clothingId: 'EyesWitch\'sSpectacles',
  },
  {
    id: 87,
    name: 'Tarsal Slippers',
    type: 'Feet',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_feet_skeletonslippers.png?alt=media&token=d0ac2d27-3e0a-4008-82dd-63c2517b8d23',
    clothingId: 'FeetTarsalSlippers',
  },
  {
    id: 88,
    name: 'Neck Bone',
    type: 'Neck',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_neck_neckbone.png?alt=media&token=3c1f8a1c-2555-467d-963c-f8e08339d55a',
    clothingId: 'NeckNeckBone',
  },
  {
    id: 89,
    name: 'Rib Fleece',
    type: 'Body',
    clothingSet: 'Halloween Hunt',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fhalloween-hunts%2Fclothing_body_skeletonfleece.png?alt=media&token=0d9f4a4e-ccb8-483f-b53f-8b91525c3289',
    clothingId: 'BodyRibFleece',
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
