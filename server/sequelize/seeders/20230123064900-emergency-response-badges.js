/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const badges = [
  {
    prizePosition: 1,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/em_car_1st.png',
    toolTip: 'Emergency Response 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/em_car_2nd.png',
    toolTip: 'Emergency Response 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/em_car_3rd.png',
    toolTip: 'Emergency Response 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/em_car_top10.png',
    toolTip: 'Emergency Response Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/em_car_top50.png',
    toolTip: 'Emergency Response Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'emergency-response',
    },
    limit: 1,
    plain: false,
  }, []);

  return tournaments[0].id;
};

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const tournamentId = await getTournamentId(queryInterface);
    await queryInterface.bulkInsert('tournamentBadges', badges.map((badge) => ({
      ...badge,
      tournamentId,
    })));
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const tournamentId = await getTournamentId(queryInterface);
    await queryInterface.bulkDelete('tournamentBadges', { tournamentId });
  },
};
