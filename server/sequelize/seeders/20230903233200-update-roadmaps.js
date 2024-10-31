'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('roadMaps',  {}, { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [
        {
          id: 'closed-beta',
          order: 1,
          title: '',
          headline: 'Closed Beta',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/InitialChickenMint.jpg',
        },
        {
          id: 'public-beta',
          order: 2,
          title: '',
          headline: 'Public Beta',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/LaunchedRacing.jpg',
        },
        {
          id: 'first-tournament',
          order: 3,
          title: '',
          headline: 'First Tournament',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/FirstTournament.jpg',
        },
        {
          id: 'unleashed-talents',
          order: 4,
          title: '',
          headline: 'Unleashed Talents',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/UnleashedTalents.jpg',
        },
        {
          id: 'private-marketplace',
          order: 5,
          title: '',
          headline: 'Private Marketplace',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/MarketplaceLaunched.jpg',
        },
        {
          id: 'wearables-available',
          order: 6,
          title: '',
          headline: 'Wearables Available',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/WearablesAvailable.jpg',
        },
        {
          id: 'team-tournaments',
          order: 7,
          title: '',
          headline: 'Team Tournaments',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/TeamTournament.jpg',
        },
        {
          id: 'fusion-lab',
          order: 8,
          title: '',
          headline: 'Fusion Lab',
          isLocked: false,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/FusionLabOpened.jpg',
        },
        {
          id: 'bawk-presale',
          order: 9,
          title: '',
          headline: '#BAWK presale',
          isLocked: false,
        },
        {
          id: 'dex-listing',
          order: 10,
          title: '',
          headline: 'DEX listing',
          isLocked: true,
        },
        {
          id: 'scale-marketing',
          order: 11,
          title: '',
          headline: 'Scale Marketing',
          isLocked: true,
        },
        {
          id: 'bawk-races',
          order: 12,
          title: '',
          headline: '#BAWK Races',
          isLocked: true,
        },
        {
          id: 'stadiums',
          order: 13,
          title: '',
          headline: 'Stadiums',
          isLocked: true,
        },
        {
          id: 'land',
          order: 14,
          title: '',
          headline: 'Land',
          isLocked: true,
        },
        {
          id: 'breeding',
          order: 15,
          title: '',
          headline: 'Breeding',
          isLocked: true,
        },
        {
          id: 'new-games',
          order: 16,
          title: '',
          headline: 'New Games',
          isLocked: true,
        },
        {
          id: 'journey-continues',
          order: 17,
          title: '',
          headline: 'Journey Continues',
          isLocked: true,
        },
      ], { transaction: t });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('roadMaps',  {}, { transaction: t });
    });
  },
};
