/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FChristmas_1.png?alt=media&token=8bf69500-381d-40ea-b8f8-f2678fc2ba74',
    toolTip: 'Christmas Cracker 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FChristmas_2.png?alt=media&token=21c1bc09-9af3-424d-a07a-cf984770abdc',
    toolTip: 'Christmas Cracker 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FChristmas_3.png?alt=media&token=95d4e82d-58d3-417e-a791-df920dc3044f',
    toolTip: 'Christmas Cracker 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FChristmas_4.png?alt=media&token=1df32c74-082e-4e7e-ac29-006973dae670',
    toolTip: 'Christmas Cracker Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FChristmas_5.png?alt=media&token=3d8cc0d4-ae71-419a-9fb4-ffed779120ab',
    toolTip: 'Christmas Cracker Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'christmas-cracker',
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
