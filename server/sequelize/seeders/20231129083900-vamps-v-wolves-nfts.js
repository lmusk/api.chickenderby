// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit#gid=219527856

const nftPrizes = [
  {
    id: 345,
    name: 'Vampire Dress',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/body_vampirebodice.png',
    clothingId: 'BodyVampireDress',
  },
  {
    id: 346,
    name: 'Vampire Bat Clip',
    type: 'Head',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/head_VampireHairclip.png',
    clothingId: 'HeadVampireBatClip',
  },
  {
    id: 347,
    name: 'Vampire Glasses',
    type: 'Eyes',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/eyes_vampiregklasses.png',
    clothingId: 'EyesVampireGlasses',
  },
  {
    id: 348,
    name: 'Vampire Cloak',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/neck_VampireCloak.png',
    clothingId: 'NeckVampireCloak',
  },
  {
    id: 349,
    name: 'Werewolf Skin',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/body_werewolfskin.png',
    clothingId: 'BodyWerewolfSkin',
  },
  {
    id: 350,
    name: 'Werewolf Mask',
    type: 'Head',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/head_werewolfmask.png',
    clothingId: 'HeadWerewolfMask',
  },
  {
    id: 351,
    name: 'Werewolf Collar',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/neck_werewolfcolllar.png',
    clothingId: 'NeckWerewolfCollar',
  },
  {
    id: 352,
    name: 'Werewolf Claws',
    type: 'Feet',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/feet_werewolfpaws.png',
    clothingId: 'FeetWerewolfClaws',
  },
  {
    id: 353,
    name: 'Vampires Vs Werewolves Gold Medal',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/GoldMedal.png',
    clothingId: 'NeckVampiresVsWerewolvesGoldMedal',
  },
  {
    id: 354,
    name: 'Vampires Vs Werewolves Platinum Medal',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d1kai45begfsqo.cloudfront.net/clothings/vamps-v-wolves/PlatinumMedal.png',
    clothingId: 'NeckVampiresVsWerewolvesSilverMedal',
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
