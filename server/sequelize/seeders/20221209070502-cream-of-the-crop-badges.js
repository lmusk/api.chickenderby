/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FCream_Of_The_Crop_1.png?alt=media&token=aed618ab-753c-4dbe-9b83-5c338b371c0b',
    toolTip: 'Cream of the Crop 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FCream_Of_The_Crop_2.png?alt=media&token=ef65a5c4-e886-478e-9e0b-d2378165b896',
    toolTip: 'Cream of the Crop 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FCream_Of_The_Crop_3.png?alt=media&token=a4fdf87c-ca13-46a4-a482-9c7f27061bd6',
    toolTip: 'Cream of the Crop 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FCream_Of_The_Crop_4.png?alt=media&token=e7817eb6-76a6-401e-8e11-d365d245374e',
    toolTip: 'Cream of the Crop Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FCream_Of_The_Crop_5.png?alt=media&token=9b87696a-021b-4fb9-b632-db6ba173f1e5',
    toolTip: 'Cream of the Crop Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'cream-of-the-crop',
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
