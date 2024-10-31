const { checkPrizePool } = require('../../services/raceService');

const terrainIds = {
  Dirt: 1,
  Grass: 2,
  Road: 3,
  Rock: 4,
  Sand: 5,
  Snow: 6,
  Track: 7,
};

const mapRaces = (raceData) => {
  const {
    terrain, type, peckingOrder, unlimitPO, ...other
  } = raceData;

  return {
    ...other,
    peckingOrder: peckingOrder.toUpperCase(),
    terrainId: terrainIds[terrain] || terrainIds.Dirt,
    type: type.toLowerCase(),
    unlimitPO: unlimitPO === 'Yes' ? 1 : 0,
  };
};

const mapLanes = (raceRecord) => {
  const lanes = [];
  for (let i = 0; i < raceRecord.maxCapacity; i += 1) {
    lanes.push({
      laneNumber: i + 1, raceId: raceRecord.id,
    });
  }

  return lanes;
};

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    // eslint-disable-next-line global-require
    const baseAutoRaces = require('../baseData/initialAutoRacesProduction.json');
    const autoRaces = baseAutoRaces.map(mapRaces);
    for (const race of autoRaces) {
      checkPrizePool(race);
    }

    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('races', autoRaces, {
        transaction: t,
      });

      const races = await queryInterface.rawSelect('races', {
        where: {
          name: autoRaces.map((race) => race.name),
          peckingOrder: autoRaces.map((race) => race.peckingOrder),
          location: autoRaces.map((race) => race.location),
          terrainId: autoRaces.map((race) => race.terrainId),
          type: autoRaces.map((race) => race.type),
        },
        order: [['id', 'DESC']],
        limit: autoRaces.length,
        plain: false,
        transaction: t,
      }, []);

      for (const raceRecord of races) {
        const lanes = mapLanes(raceRecord);
        await queryInterface.bulkInsert('lanes', lanes, {
          transaction: t,
        });
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    // eslint-disable-next-line global-require
    const baseAutoRaces = require('../baseData/initialAutoRacesProduction.json');
    const autoRaces = baseAutoRaces.map(mapRaces);

    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return;
    }

    await queryInterface.sequelize.transaction(async (t) => {
      const races = await queryInterface.rawSelect('races', {
        where: {
          name: autoRaces.map((race) => race.name),
          peckingOrder: autoRaces.map((race) => race.peckingOrder),
          location: autoRaces.map((race) => race.location),
          terrainId: autoRaces.map((race) => race.terrainId),
          type: autoRaces.map((race) => race.type),
        },
        order: [['id', 'DESC']],
        limit: autoRaces.length,
        plain: false,
        transaction: t,
      }, []);

      const raceIds = races.map((race) => race.id);

      await queryInterface.bulkDelete('lanes', {
        raceId: raceIds,
      }, {
        transaction: t,
      });

      await queryInterface.bulkDelete('races', {
        id: raceIds,
      }, {
        transaction: t,
      });
    });
  },
};
