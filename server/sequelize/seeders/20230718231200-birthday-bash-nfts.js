// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=371382778

const nftPrizes = [
  {
    id: 263,
    name: '2nd Birthday Streamers',
    type: 'Neck',
    clothingSet: '2nd Birthday Bash',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/birthday-bash/neck_secondbirthdaystreamers.png',
    clothingId: 'NeckStreamers',
  },
  {
    id: 264,
    name: '2nd Birthday Shirt',
    type: 'Body',
    clothingSet: '2nd Birthday Bash',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/birthday-bash/body_secondbirthdayshirt.png',
    clothingId: 'Body2Shirt',
  },
  {
    id: 265,
    name: '2nd Birthday Dress',
    type: 'Body',
    clothingSet: '2nd Birthday Bash',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/birthday-bash/body_secondbirthdaydress.png',
    clothingId: 'BodyBirthdayChickDress',
  },
  {
    id: 266,
    name: '2nd Birthday Flame Frames',
    type: 'Eyes',
    clothingSet: '2nd Birthday Bash',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/birthday-bash/eyes_secondbirthdayflameframes.png',
    clothingId: 'EyesFireGlasses',
  },
  {
    id: 267,
    name: '2nd Birthday Cake',
    type: 'Head',
    clothingSet: '2nd Birthday Bash',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/birthday-bash/head_secondbirthdaycakehat.png',
    clothingId: 'HeadCakeWithCandles',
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
