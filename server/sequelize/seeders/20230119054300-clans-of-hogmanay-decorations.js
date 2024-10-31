/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1_zBULhgp8l9gF9GN9KPbV3w7PyEKXYiBAhG2rdrEK2g/edit#gid=1483034709

const nfts = [
  {
    id: 11,
    name: 'Flaming Clan Machete',
    image: 'https://d27f7k2pulu3i4.cloudfront.net/decorations/flamingclansword.png',
    type: 'Trophy',
    decorationSet: 'Clans of Hogmanay',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyFlamingClanMachete',
  },
];

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('decorations', nfts);
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const nftIds = nfts.map((nft) => nft.id);
    await queryInterface.bulkDelete('decorations', {
      id: nftIds,
    });
  },
};
