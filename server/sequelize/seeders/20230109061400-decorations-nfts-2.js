/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const nfts = [
  {
    id: 5,
    name: 'Christmas Cracker - Festive Fowl',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_ChristmasCracker.png?alt=media&token=780c9919-a5f5-4513-af1c-08d2dcd57cc6',
    type: 'Trophy',
    decorationSet: 'Christmas Cracker',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyChristmasCrackerFestiveFowl',
  },
  {
    id: 6,
    name: '1st Place Tournament Winner',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_tournament_gold.png?alt=media&token=0d5fe3c0-9b9e-475c-a81e-93b68c764871',
    type: 'Trophy',
    decorationSet: 'Tournament Winners',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyTournamentGold',
  },
  {
    id: 7,
    name: '2nd Place Tournament Winner',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_tournament_silver.png?alt=media&token=e9d64a7a-8de3-4a5a-95fb-232bb4ac5cea',
    type: 'Trophy',
    decorationSet: 'Tournament Winners',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyTournamentSilver',
  },
  {
    id: 8,
    name: '3rd Place Tournament Winner',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ftrophy_tournament_bronze.png?alt=media&token=e08056a9-8694-4864-a44b-823ebf6183ae',
    type: 'Trophy',
    decorationSet: 'Tournament Winners',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyTournamentBronze',
  },
  {
    id: 9,
    name: 'Fledge Totem Stage 1: Genesis',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ffledge_totem_genesis.png?alt=media&token=d5cfc81d-188f-44dc-9e17-67cb4858640b',
    type: 'Totem',
    decorationSet: 'Weekend Challenge',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyFledgeGenesis',
  },
  {
    id: 10,
    name: 'Fledge Totem Stage 2: Roost',
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/decorations%2Ffledge_totem_roost.png?alt=media&token=ebfed3fd-29b9-471a-b133-6d747799ced5',
    type: 'Totem',
    decorationSet: 'Weekend Challenge',
    width: 1,
    length: 1,
    area: 1,
    reference: 'TrophyFledgeRoost',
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
