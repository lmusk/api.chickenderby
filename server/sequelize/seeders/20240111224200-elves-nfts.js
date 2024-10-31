// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=177990803

const nftPrizes = [
  {
    id: 366,
    name: 'Blue Elf Hat',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/head_blueelfhat.png',
    clothingId: 'HeadBlueElfHat',
  },
  {
    id: 367,
    name: 'Blue Elf Suit',
    type: 'Body',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/body_blueelfsuit.png',
    clothingId: 'BodyBlueElfSuit',
  },
  {
    id: 368,
    name: 'Blue Elf Boots',
    type: 'Feet',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/feet_blueelfshoes.png',
    clothingId: 'FeetBlueElfBoots',
  },
  {
    id: 369,
    name: 'Red Elf Hat',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/head_redelfhat.png',
    clothingId: 'HeadRedElfHat',
  },
  {
    id: 370,
    name: 'Red Elf Suit',
    type: 'Body',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/body_redelfsuit.png',
    clothingId: 'BodyRedElfSuit',
  },
  {
    id: 371,
    name: 'Red Elf Boots',
    type: 'Feet',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/feet_redelfshoes.png',
    clothingId: 'FeetRedElfBoots',
  },
  {
    id: 372,
    name: 'Green Elf Hat',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/head_greenelfhat.png',
    clothingId: 'HeadGreenElfHat',
  },
  {
    id: 373,
    name: 'Green Elf Suit',
    type: 'Body',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/body_greenelfsuit.png',
    clothingId: 'BodyGreenElfSuit',
  },
  {
    id: 374,
    name: 'Green Elf Boots',
    type: 'Feet',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/feet_greenelfshoes.png',
    clothingId: 'FeetGreenElfBoots',
  },
  {
    id: 375,
    name: 'Angel Robe',
    type: 'Body',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/body_angelrobes.png',
    clothingId: 'BodyAngelRobe',
  },
  {
    id: 376,
    name: 'Angel Halo',
    type: 'Head',
    clothingSet: 'Christmas Cracker',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/elves/head_angelhalo.png',
    clothingId: 'HeadAngelHalo',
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
