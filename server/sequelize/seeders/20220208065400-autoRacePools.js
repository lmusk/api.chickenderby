module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const terrainIds = {
      Dirt: 1,
      Grass: 2,
      Road: 3,
      Rock: 4,
      Sand: 5,
      Snow: 6,
      Track: 7,
    };

    const isProduction = process.env.NODE_ENV === 'production';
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

    // eslint-disable-next-line global-require
    const basePools = isProduction ? require('../baseData/autoRacePoolProduction.json') : require('../baseData/autoRacePoolStaging.json');
    const autoRacePools = basePools.map(mapRaces);

    await queryInterface.sequelize.transaction(async (t) => {
      // truncate the original pool
      await queryInterface.bulkDelete('autoRacePools', {}, {
        transaction: t,
      });

      await queryInterface.bulkInsert('autoRacePools', autoRacePools, {
        transaction: t,
      });

      const baseAutoRaces = isProduction
        // eslint-disable-next-line global-require
        ? require('../baseData/initialAutoRacesProduction.json') : require('../baseData/initialAutoRacesStaging.json');
      const autoRaces = baseAutoRaces.map(mapRaces);

      await queryInterface.bulkInsert('races', autoRaces, {
        transaction: t,
      });

      const races = await queryInterface.rawSelect('races', {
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
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('autoRacePools', {}, {
        transaction: t,
      });

      await queryInterface.bulkDelete('lanes', {}, {
        transaction: t,
      });

      await queryInterface.bulkDelete('races', {
        type: 'automatic',
      }, {
        transaction: t,
      });
    });
  },
};
