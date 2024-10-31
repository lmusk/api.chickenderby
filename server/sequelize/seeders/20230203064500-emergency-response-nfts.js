/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=1006186259

const nftPrizes = [
  {
    id: 142,
    name: 'Doctor\'s Stethoscope',
    type: 'Neck',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/neck_doctors_stethoscope.png',
    clothingId: 'NeckDoctorsStethoscope',
  },
  {
    id: 143,
    name: 'Doctor\'s Blue Shoe Covers',
    type: 'Feet',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/feet_doctors_blue_shoe_covers.png',
    clothingId: 'FeetDoctorsBlueShoeCovers',
  },
  {
    id: 144,
    name: 'Doctor\'s Scrubs',
    type: 'Body',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/body_doctors_blue_scrubs.png',
    clothingId: 'BodyDoctorsBlueScrubs',
  },
  {
    id: 145,
    name: 'Doctor\'s Head Mirror',
    type: 'Head',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/head_doctors_head_mirror.png',
    clothingId: 'HeadDoctorsHeadMirror',
  },
  {
    id: 146,
    name: 'Firefighter\'s Coat',
    type: 'Body',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/body_fire_fighters_coat.png',
    clothingId: 'BodyFirefightersCoat',
  },
  {
    id: 147,
    name: 'Firefighter\'s Helmet',
    type: 'Head',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/head_fire_fighters_helmet.png',
    clothingId: 'HeadFirefightersHelmet',
  },
  {
    id: 148,
    name: 'Firefighter\'s Boots',
    type: 'Feet',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/feet_fire_fighter_boots.png',
    clothingId: 'FeetFirefightersBoots',
  },
  {
    id: 149,
    name: 'Police Officer\'s Shirt',
    type: 'Body',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/body_police_officers_shirt.png',
    clothingId: 'BodyPoliceOfficersShirt',
  },
  {
    id: 150,
    name: 'Police Officer\'s Cap',
    type: 'Head',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/head_police_officers_cap.png',
    clothingId: 'HeadPoliceOfficersCap',
  },
  {
    id: 151,
    name: 'Police Officer\'s Shoes',
    type: 'Feet',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/feet_police_officer_shoes.png',
    clothingId: 'FeetPoliceOfficersShoes',
  },
  {
    id: 152,
    name: 'Life Preserver',
    type: 'Neck',
    clothingSet: 'Emergency Response',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/emergency-response/neck_life_preserver.png',
    clothingId: 'NeckLifePreserver',
  },
  {
    id: 153,
    name: 'Black Flippers',
    type: 'Feet',
    clothingSet: 'Seasons',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/seasons/feet_black_flippers.png',
    clothingId: 'FeetBlackFlippers',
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
