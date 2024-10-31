'use strict';

const roadMaps = [{
  id: 'early-may-season',
  order: 31,
  timeline: '1ST MAY',
  title: 'NEW SEASON',
  headline: 'EARLY MAY SEASON',
  summary: 'Season 10 is a go.',
}, {
  id: 'charlies-raffle',
  order: 32,
  timeline: '2ND MAY',
  title: 'PRIZE DRAW',
  headline: 'CHARLIE\'S CHALLENGES RAFFLE',
  summary: 'WETH, Wearables and more up for grabs.',
}, {
  id: 's9-cc-wearables',
  order: 33,
  timeline: '3RD MAY',
  title: 'GRAB YOUR GEAR',
  headline: 'WEARABLES DEPLOYED',
  summary: 'S9 and CC wearables, right to your wallet.',
}, {
  id: 'fusion-fest',
  order: 34,
  timeline: '4TH MAY',
  title: 'NEW EVENT',
  headline: 'FUSION FEST',
  summary: 'Time to get your fuse on.',
}, {
  id: 'fusion-fest-raffle',
  order: 35,
  timeline: '11TH MAY',
  title: 'PRIZE DRAW',
  headline: 'FUSION FEST RAFFLE',
  summary: 'What will you win?',
}, {
  id: 'late-may-season',
  order: 36,
  timeline: '15TH MAY',
  title: 'NEW SEASON',
  headline: 'LATE MAY SEASON',
  summary: 'Season 11 is ready for you.',
}, {
  id: 'may-mutants-drop',
  order: 37,
  timeline: '16TH MAY',
  title: 'GRAB YOUR GEAR',
  headline: 'MAY & MUTANTS DROP',
  summary: 'Much merch might emerge.',
}, {
  id: 'team-tournament-2',
  order: 38,
  timeline: '17TH MAY',
  title: 'FLOCK TOGETHER',
  headline: 'TEAM TOURNAMENT 2',
  summary: 'Work together and win.',
}];

module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('roadMaps', roadMaps);
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.bulkDelete('roadMaps', { id: roadMaps.map((record) => record.id) });
  },
};
