/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FOktoberfest%20_1.png?alt=media&token=bb4b17e6-aa0e-4bc0-8c99-f1d53d3cf6cf',
    toolTip: 'Oktoberbest 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FOktoberfest%20_2.png?alt=media&token=db18387d-0a12-4947-9328-96517cf51d39',
    toolTip: 'Oktoberbest 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FOktoberfest%20_3.png?alt=media&token=ddc252a5-72fd-480d-ae2a-fef1119318be',
    toolTip: 'Oktoberbest 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FOktoberfest%20_4.png?alt=media&token=693ef2e0-5461-45ac-88a4-8ee2f75b326d',
    toolTip: 'Oktoberbest Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FOktoberfest%20_5.png?alt=media&token=73a2fddc-6d7a-4867-bf40-a65178482046',
    toolTip: 'Oktoberbest Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'oktoberbest',
    },
    limit: 1,
    plain: false,
  }, []);

  return tournaments[0].id;
};

const getTournamentBadgeId = async (queryInterface, { tournamentId, prizePosition, transaction }) => {
  const tournamentBadges = await queryInterface.rawSelect('tournamentBadges', {
    where: {
      tournamentId,
      prizePosition,
    },
    limit: 1,
    plain: false,
    transaction,
  }, []);

  return tournamentBadges[0].id;
};

const getChickenIdsForTournamentBadge = async (queryInterface, {
  tournamentId, positionMin, positionMax, transaction,
}) => {
  const tournamentRankings = await queryInterface.rawSelect('tournamentRankings', {
    where: {
      tournamentId,
      position: {
        [Op.gt]: positionMin,
        [Op.lte]: positionMax,
      },
    },
    plain: false,
    transaction,
  }, []);

  return tournamentRankings.map((ranking) => ranking.chickenId);
};

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const tournamentId = await getTournamentId(queryInterface);
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('tournamentBadges', badges.map((badge) => ({
        ...badge,
        tournamentId,
      })), { transaction: t });

      for (let i = 0; i < badges.length; i += 1) {
        const badge = badges[i];
        const { prizePosition } = badge;
        const tournamentBadgeId = await getTournamentBadgeId(queryInterface, {
          tournamentId,
          prizePosition,
          transaction: t,
        });

        const positionMin = i > 0 ? badges[i - 1].prizePosition : 0;
        const chickenIds = await getChickenIdsForTournamentBadge(queryInterface, {
          tournamentId,
          positionMin,
          positionMax: prizePosition,
          transaction: t,
        });

        if (chickenIds.length > 0) {
          await queryInterface.bulkInsert('chickenTournamentBadges', chickenIds.map((chickenId) => ({
            chickenId,
            tournamentBadgeId,
          })), { transaction: t });
        }
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const tournamentId = await getTournamentId(queryInterface);
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('tournamentBadges', { tournamentId }, { transaction: t });

      for (const badge of badges) {
        const { prizePosition } = badge;
        const tournamentBadgeId = await getTournamentBadgeId(queryInterface, {
          tournamentId,
          prizePosition,
          transaction: t,
        });

        await queryInterface.bulkDelete('chickenTournamentBadges', { tournamentBadgeId }, { transaction: t });
      }
    });
  },
};
