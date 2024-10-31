'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const isProduction = process.env.NODE_ENV === 'production';

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 45,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/41_StreakingRaffleDraw.jpeg',
      }, { id: 'streaking-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 47,
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/42_GrabYourGearSC3.jpeg',
        timeline: '19TH JUL',
      }, { id: 'bacon-bifocals' }, {
        transaction: t,
      });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'cream-of-the-crop-2',
        order: 46,
        timeline: '18TH JUL',
        title: 'WHO\'S THE BEST?',
        headline: 'CREAM OF THE CROP 2 - Sultan vs Sultan',
        summary: '100s vs 100s.',
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/44_CreamOfTheCrop.jpeg',
        link: isProduction ? 'https://www.chickenderby.com/tournament/cream-of-the-crop-2' : 'https://dev.chickenderby.com/tournament/cream-of-the-crop-2',
        isNewTab: false,
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'birthday-suits',
        order: 48,
        timeline: '19TH JUL',
        title: 'GRAB YOUR GEAR',
        headline: 'BIRTHDAY SUITS',
        summary: '2nd Birthday Bash prizes begin distribution.',
        isLocked: false,
        imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/45_Birthday_Bash_prizes.jpeg',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'team-tournament-3',
        order: 49,
        timeline: '26TH JUL',
        title: 'FLOCK TOGETHER',
        headline: 'TEAM TOURNAMENT 3',
        summary: 'Race together and win!',
      }], { transaction: t });

      await queryInterface.bulkInsert('roadMaps',  [{
        id: 'heritage-medals',
        order: 50,
        timeline: '27TH JUL',
        title: 'GRAB YOUR GEAR',
        headline: 'HERITAGE MEDALS',
        summary: 'Cream of the Crop 2 prizes begin distribution.',
      }], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 51,
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 52,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkUpdate('roadMaps', {
        order: 45,
        isLocked: true,
        imageUrl: null,
      }, { id: 'streaking-raffle' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 46,
        isLocked: true,
        imageUrl: null,
        timeline: '13TH JUL',
      }, { id: 'bacon-bifocals' }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('roadMaps',  {
        id: ['cream-of-the-crop-2', 'birthday-suits', 'team-tournament-3','heritage-medals'],
      }, { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 47,
      }, { id: 'race-timers' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 48,
      }, { id: 'decoration-drop' }, {
        transaction: t,
      });
    });
  },
};
