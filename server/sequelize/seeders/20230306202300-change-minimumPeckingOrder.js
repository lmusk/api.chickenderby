'use strict';

const chickenIds = [
  6371,
  31775,
  10329,
  15425,
  11463,
  21801,
  658,
  7661,
  7810,
  11961,
  22025,
  22080,
  26531,
  27505,
  29773,
  22831,
  22883,
  17237,
  3462,
  18393,
  31391,
  29927,
  2006,
  1663,
  19977,
  14326,
  24445,
  3235,
  5796,
  7458,
  8057,
  11553,
  18545,
  20819,
  21032,
  15231,
  4569,
  10581,
  13601,
  20564,
  25154,
  12450,
  13903,
  15729,
  17955,
  29229,
  31402,
  32102,
  2592,
  7468,
  8442,
  9172,
  9947,
  16144,
  17143,
  23571,
  28029,
  30420,
  31357,
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('chickens', {
      minimumPeckingOrder: 'A',
    }, { id: chickenIds });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('chickens', {
      minimumPeckingOrder: 'S',
    }, { id: chickenIds });
  },
};
