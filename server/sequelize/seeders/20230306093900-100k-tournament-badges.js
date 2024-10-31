/* eslint-disable max-len */
const { Op } = require('sequelize');

const badges = [
  {
    prizePosition: 1,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/100k_tournament_1st.png',
    toolTip: '100k Tournament 1st Place Finisher',
  },
  {
    prizePosition: 2,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/100k_tournament_2nd.png',
    toolTip: '100k Tournament 2nd Place Finisher',
  },
  {
    prizePosition: 3,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/100k_tournament_3rd.png',
    toolTip: '100k Tournament 3rd Place Finisher',
  },
  {
    prizePosition: 10,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/100k_tournament_top10.png',
    toolTip: '100k Tournament Top 10 Finisher',
  },
  {
    prizePosition: 50,
    image: 'https://d27f7k2pulu3i4.cloudfront.net/badges/tournaments/100k_tournament_top50.png',
    toolTip: '100k Tournament Top 50 Finisher',
  },
];

const getTournamentId = async (queryInterface) => {
  const tournaments = await queryInterface.rawSelect('tournaments', {
    where: {
      url: '100k-tournament',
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
      for (const badge of badges) {
        const { prizePosition } = badge;
        const tournamentBadgeId = await getTournamentBadgeId(queryInterface, {
          tournamentId,
          prizePosition,
          transaction: t,
        });

        await queryInterface.bulkDelete('chickenTournamentBadges', { tournamentBadgeId }, { transaction: t });
      }

      await queryInterface.bulkDelete('tournamentBadges', { tournamentId }, { transaction: t });
    });
  },
};
