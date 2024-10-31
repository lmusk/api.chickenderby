/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=629467906

const clothings = [{
  id: 28,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Body_FancySuit.png?alt=media&token=c2bd8123-dbc8-435a-ac5f-6a79c9bbffff',
},
{
  id: 29,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Eyes_CoolShades.png?alt=media&token=38364a48-d840-4ce3-8558-2d4848f4b1a6',
},
{
  id: 30,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Eyes_SkiGoggles.png?alt=media&token=c35c6184-fb01-4942-9504-6a21439bbb7c',
},
{
  id: 31,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Head_TinFoilHat.png?alt=media&token=d5761342-0f36-4ceb-97eb-b7253a0088f0',
},
{
  id: 32,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Neck_GreenSpottedNeckerchief.png?alt=media&token=11c64cdc-c9be-42af-9e2c-97019bbe9c27',
},
{
  id: 33,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Neck_BlueCravat.png?alt=media&token=ecbfad00-8dc7-492d-9981-3877265691bf',
},
{
  id: 34,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2F20K%2FClothing_Feet_FancyWingtips.png?alt=media&token=90f0b3ff-18fd-4726-b62a-f3e33cdeae8f',
},
{
  id: 57,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2FClothing_Head_PirateHat.png?alt=media&token=ce0dbb00-0868-4fef-97c1-406e9ff68512',
},
{
  id: 58,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2FClothing_Eyes_GeekGlasses.png?alt=media&token=f04e16d8-ac5f-4698-a09d-6c56b83a498b',
},
{
  id: 59,
  image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2FClothing_Neck_GoldChain.png?alt=media&token=0bd4966f-c81f-4017-9a0b-ef3f5be2f820',
}];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    for (const clothing of clothings) {
      await queryInterface.bulkUpdate('clothings', {
        image: clothing.image,
      }, { id: clothing.id });
    }
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    for (const clothing of clothings) {
      await queryInterface.bulkUpdate('clothings', {
        image: clothing.image,
      }, { id: clothing.id });
    }
  },
};
