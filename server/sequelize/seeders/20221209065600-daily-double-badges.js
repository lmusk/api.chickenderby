/* eslint-disable max-len */
// https://docs.google.com/spreadsheets/d/1osYq8YcXh3gIgXxJ676w2wduNJfp1hOViZTSqrkRBT0/edit#gid=673992545
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FDaily_Dbouble_1.png?alt=media&token=947837b6-82ae-4eef-807b-2bc18b425018',
    toolTip: 'Daily Double 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FDaily_Dbouble_2.png?alt=media&token=3f518b44-af38-4887-b1a7-da777dfb07dc',
    toolTip: 'Daily Double 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FDaily_Dbouble_3.png?alt=media&token=97492f86-2df7-4c15-955c-f3acf2abb5a2',
    toolTip: 'Daily Double 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FDaily_Dbouble_4.png?alt=media&token=fb94e8da-f71e-4c83-a379-671a9b1a1621',
    toolTip: 'Daily Double Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/badges%2Ftournaments%2FDaily_Dbouble_5.png?alt=media&token=eb4b7b2c-aa8c-457e-a77e-405c5fc2e42f',
    toolTip: 'Daily Double Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: 'daily-double',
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
