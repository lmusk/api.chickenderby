// https://docs.google.com/spreadsheets/d/1sqpM63-OvvvZ6U9-S1C7MpbTIMATb44iKYbj2hiQ-gA/edit?pli=1#gid=321886594

const nftPrizes = [
  {
    id: 292,
    name: 'Henchanters Bard\'s Lute',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/neck_bardslute.png',
    clothingId: 'NeckLute',
  },
  {
    id: 293,
    name: 'Henchanters Bard\'s Tunic',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/body_bardstunic.png',
    clothingId: 'BodyBard',
  },
  {
    id: 294,
    name: 'Gallus Gallus Wizard\'s Hat',
    type: 'Head',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/head_GallusGallusWizardHat.png',
    clothingId: 'HeadSilverWizardHat',
  },
  {
    id: 295,
    name: 'Gallus Gallus Wizard\'s Robes',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/body_wizardrobes.png',
    clothingId: 'BodySilverWizard',
  },
  {
    id: 296,
    name: 'Fastbeaks Rogue\'s Leather Armour',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/body_roguesarmour.png',
    clothingId: 'BodyRogue',
  },
  {
    id: 297,
    name: 'Fastbeaks Rogue\'s Cloak',
    type: 'Neck',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/neck_roguescape.png',
    clothingId: 'NeckRogueCloak',
  },
  {
    id: 298,
    name: 'Clickity Chicks Monk\'s Robes',
    type: 'Body',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/body_monksrobe.png',
    clothingId: 'BodyMonk',
  },
  {
    id: 299,
    name: 'Clickity Chicks Monk\'s Sandals',
    type: 'Feet',
    clothingSet: 'Team Tournament',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/clothings/team-tournament-4/feet_monksandals.png',
    clothingId: 'FeetMonkSandals',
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
