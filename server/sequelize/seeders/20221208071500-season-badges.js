/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const badges = [
  {
    peckingOrder: 'S',
    prizePercent: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FDiamond%20Badges%20S.png?alt=media&token=79e243bd-1c2b-415f-82f1-f5b1df043869',
    toolTip: 'Top 1% S Season Finisher',
  },
  {
    peckingOrder: 'S',
    prizePercent: 5,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FGold%20Badges%20S.png?alt=media&token=5b8c2718-c3ce-4b17-b4f6-f218cc340d71',
    toolTip: 'Top 5% S Season Finisher',
  },
  {
    peckingOrder: 'S',
    prizePercent: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FSilver%20Badges%20S.png?alt=media&token=a920d44d-0812-4780-93a7-014573bdd00c',
    toolTip: 'Top 10% S Season Finisher',
  },
  {
    peckingOrder: 'S',
    prizePercent: 20,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FBronze%20Badges%20S.png?alt=media&token=be15dbf7-1158-4fa6-899f-23205ac0b01d',
    toolTip: 'Top 20% S Season Finisher',
  },
  {
    peckingOrder: 'A',
    prizePercent: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FDiamond%20Badges%20A.png?alt=media&token=8f90f445-335b-4dd3-9c15-ed2d0d010940',
    toolTip: 'Top 1% A Season Finisher',
  },
  {
    peckingOrder: 'A',
    prizePercent: 5,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FGold%20Badges%20A.png?alt=media&token=1cd9472f-c70a-42d6-9e91-c6654eb76dc4',
    toolTip: 'Top 5% A Season Finisher',
  },
  {
    peckingOrder: 'A',
    prizePercent: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FSilver%20Badges%20A.png?alt=media&token=cfeb80b5-a097-40f6-9fdc-cd2ba8c50091',
    toolTip: 'Top 10% A Season Finisher',
  },
  {
    peckingOrder: 'A',
    prizePercent: 20,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FBronze%20Badges%20A.png?alt=media&token=565b3efb-a0ac-4762-b02f-ef9b0314902e',
    toolTip: 'Top 20% A Season Finisher',
  },
  {
    peckingOrder: 'B',
    prizePercent: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FDiamond%20Badges%20B.png?alt=media&token=c5877940-9e18-43c7-95db-8913c203fa4d',
    toolTip: 'Top 1% B Season Finisher',
  },
  {
    peckingOrder: 'B',
    prizePercent: 5,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FGold%20Badges%20B.png?alt=media&token=e04a5bb4-5a92-4a42-9b32-a7086097a15e',
    toolTip: 'Top 5% B Season Finisher',
  },
  {
    peckingOrder: 'B',
    prizePercent: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FSilver%20Badges%20B.png?alt=media&token=1e90e872-5357-4241-883f-41d9931162f0',
    toolTip: 'Top 10% B Season Finisher',
  },
  {
    peckingOrder: 'B',
    prizePercent: 20,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FBronze%20Badges%20B.png?alt=media&token=eb9385d2-54bf-4351-80b5-17ba30116070',
    toolTip: 'Top 20% B Season Finisher',
  },
  {
    peckingOrder: 'C',
    prizePercent: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FDiamond%20Badges%20C.png?alt=media&token=e01ffd8e-505e-4cb8-9c72-7253335ec0b1',
    toolTip: 'Top 1% C Season Finisher',
  },
  {
    peckingOrder: 'C',
    prizePercent: 5,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FGold%20Badges%20C.png?alt=media&token=03e65dc3-36b5-458e-a105-9ca06efb5898',
    toolTip: 'Top 5% C Season Finisher',
  },
  {
    peckingOrder: 'C',
    prizePercent: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FSilver%20Badges%20C.png?alt=media&token=8c892154-8b58-42e9-ae73-ebb22ccd9cda',
    toolTip: 'Top 10% C Season Finisher',
  },
  {
    peckingOrder: 'C',
    prizePercent: 20,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FBronze%20Badges%20C.png?alt=media&token=ee4b4940-7d8f-435e-b037-21d12861d73c',
    toolTip: 'Top 20% C Season Finisher',
  },
  {
    peckingOrder: 'D',
    prizePercent: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FDiamond%20Badges%20D.png?alt=media&token=61d1d11f-36c5-4abb-88ea-73f09ab9ec85',
    toolTip: 'Top 1% D Season Finisher',
  },
  {
    peckingOrder: 'D',
    prizePercent: 5,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FGold%20Badges%20D.png?alt=media&token=e1ce6c04-583d-40ed-8635-8c7caaabf08c',
    toolTip: 'Top 5% D Season Finisher',
  },
  {
    peckingOrder: 'D',
    prizePercent: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FSilver%20Badges%20D.png?alt=media&token=9dfad65a-30c3-4a32-8192-da6a25ca4362',
    toolTip: 'Top 10% D Season Finisher',
  },
  {
    peckingOrder: 'D',
    prizePercent: 20,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Fseasons%2FBronze%20Badges%20D.png?alt=media&token=81dae04d-1850-496c-a15d-9f18e95baa81',
    toolTip: 'Top 20% D Season Finisher',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('seasonBadges', badges);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('seasonBadges', {});
  },
};
