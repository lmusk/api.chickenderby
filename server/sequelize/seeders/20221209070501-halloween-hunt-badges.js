/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FHalloween_Hunt_1.png?alt=media&token=eb7d5e88-2c21-4047-86bf-b0146a0e3723',
    toolTip: 'Halloween Hunt 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FHalloween_Hunt_2.png?alt=media&token=b5753d20-79e6-4057-b94f-398fcb7cb7d8',
    toolTip: 'Halloween Hunt 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FHalloween_Hunt_3.png?alt=media&token=2f9958cb-654c-44a0-86f8-6beba2518c71',
    toolTip: 'Halloween Hunt 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FHalloween_Hunt_4.png?alt=media&token=b4b2eba5-3aae-495c-971f-f38392c0f66e',
    toolTip: 'Halloween Hunt Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FHalloween_Hunt_5.png?alt=media&token=cb2e72bf-a800-4a2d-aab7-06ac670726c8',
    toolTip: 'Halloween Hunt Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'halloween-hunt',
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
