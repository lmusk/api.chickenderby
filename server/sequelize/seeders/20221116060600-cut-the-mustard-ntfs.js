/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nftPrizes = [
  {
    id: 90,
    name: 'Orchid Riding Boots',
    type: 'Feet',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_feet_OrchidRidingBoots.png?alt=media&token=3530a811-b07a-4218-b159-db237fb7d989',
    clothingId: 'FeetOrchidRidingBoots',
  },
  {
    id: 91,
    name: 'Orchid Riding Coat',
    type: 'Body',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_body_OrchidRidingCoat.png?alt=media&token=cf4c3dd5-7867-4f9b-bc43-fbbcef0a2831',
    clothingId: 'BodyOrchidRidingCoat',
  },
  {
    id: 92,
    name: 'Orchid Riding Helmet',
    type: 'Head',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_head_OrchidRidingHelmet.png?alt=media&token=f60e534b-c577-4243-ae97-eecd4c4c6a85',
    clothingId: 'HeadOrchidRidingHelmet',
  },
  {
    id: 93,
    name: 'Tweed Riding Boots',
    type: 'Feet',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_feet_TweedRidingBoots.png?alt=media&token=92d75a8b-434c-467d-a245-285a833aae62',
    clothingId: 'FeetTweedRidingBoots',
  },
  {
    id: 94,
    name: 'Tweed Riding Coat',
    type: 'Body',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_body_TweedRidingCoat.png?alt=media&token=1a7c169b-bd10-4bb3-adfc-bab674b616c4',
    clothingId: 'BodyTweedRidingCoat',
  },
  {
    id: 95,
    name: 'Tweed Riding Helmet',
    type: 'Head',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_head_TweedRidingHelmet.png?alt=media&token=e3deb112-7308-4a2d-bab0-a63cca25fe2c',
    clothingId: 'HeadTweedRidingHelmet',
  },
  {
    id: 96,
    name: 'Rose Riding Boots',
    type: 'Feet',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_feet_RoseRidingBoots.png?alt=media&token=660e3f8f-2c31-4db7-af73-a1fcd068fd6f',
    clothingId: 'FeetRoseRidingBoots',
  },
  {
    id: 97,
    name: 'Rose Riding Coat',
    type: 'Body',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_body_RoseRidingCoat.png?alt=media&token=b68a1049-ba74-4593-8c04-6bc96b61bfa1',
    clothingId: 'BodyRoseRidingCoat',
  },
  {
    id: 98,
    name: 'Rose Riding Helmet',
    type: 'Head',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_head_RoseRidingHelmet.png?alt=media&token=4788ad4d-60db-4bd5-9a5b-31b809bcdb69',
    clothingId: 'HeadRoseRidingHelmet',
  },
  {
    id: 99,
    name: 'Duke Riding Boots',
    type: 'Feet',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_feet_DukeRidingBoots.png?alt=media&token=dc0907c2-aa18-40e1-9fad-07fef7fa5c21',
    clothingId: 'FeetDukeRidingBoots',
  },
  {
    id: 100,
    name: 'Duke Riding Coat',
    type: 'Body',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_body_DukeRidingCoat.png?alt=media&token=ad2ef43b-a611-4982-9513-97f324cbcfab',
    clothingId: 'BodyDukeRidingCoat',
  },
  {
    id: 101,
    name: 'Duke Riding Helmet',
    type: 'Head',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_hat_DukeRidingHelmet.png?alt=media&token=1fbfdeb1-9931-49e1-90c7-350cc5b9eb2d',
    clothingId: 'HeadDukeRidingHelmet',
  },
  {
    id: 102,
    name: 'Master Riding Boots',
    type: 'Feet',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_feet_MasterRidingBoots.png?alt=media&token=3be94520-2efe-4a01-a849-1301bfec0dce',
    clothingId: 'FeetMasterRidingBoots',
  },
  {
    id: 103,
    name: 'Master Riding Coat',
    type: 'Body',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_body_MasterRidingCoat.png?alt=media&token=07c776cf-f794-4995-a863-b109dfc4e1ad',
    clothingId: 'BodyMasterRidingCoat',
  },
  {
    id: 104,
    name: 'Master Riding Hat',
    type: 'Head',
    clothingSet: 'Cut The Mustard',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fcut-the-mustard%2Fclothing_head_MasterRidingHat.png?alt=media&token=cd3c4916-3cd1-4d0e-bfcf-82703bc7ead5',
    clothingId: 'HeadMasterRidingHat',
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
