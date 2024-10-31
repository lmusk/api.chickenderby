/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FThanksgiving_Day_1.png?alt=media&token=9f5227d0-1e0c-4110-b060-9c539bd89e2f',
    toolTip: 'Thanksgiving Double Helpings 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FThanksgiving_Day_2.png?alt=media&token=32c8d103-908c-471d-b4ef-c6e40a54ef8f',
    toolTip: 'Thanksgiving Double Helpings 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FThanksgiving_Day_3.png?alt=media&token=922ffd64-57f1-4679-81ef-c9f233f9ab96',
    toolTip: 'Thanksgiving Double Helpings 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FThanksgiving_Day_4.png?alt=media&token=7edcef3c-fbd2-4c0c-bc96-4da135cf7473',
    toolTip: 'Thanksgiving Double Helpings Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FThanksgiving_Day_5.png?alt=media&token=1e53cbb7-d7f3-47ca-942b-dc1b3756ae26',
    toolTip: 'Thanksgiving Double Helpings Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'thanksgiving-double-helpings',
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
