'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkInsert('roadMaps', [
        {
          id: 'commentary',
          order: 9,
          title: '',
          headline: 'Meet Travis and Tom',
          summary: 'Your Live Racing Commentators!',
          isLocked: true,
          imageUrl: 'https://d27f7k2pulu3i4.cloudfront.net/roadmaps/TravisTom.png',
        },
      ], { transaction: t });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 10,
      }, { id: 'bawk-presale' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 11,
      }, { id: 'stadiums' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 12,
      }, { id: 'breeding' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 13,
      }, { id: 'bawk-races' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 14,
      }, { id: 'scale-marketing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 15,
      }, { id: 'dex-listing' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 16,
      }, { id: 'land' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 17,
      }, { id: 'new-games' }, {
        transaction: t,
      });

      await queryInterface.bulkUpdate('roadMaps', {
        order: 18,
      }, { id: 'journey-continues' }, {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.sequelize.transaction(async (t) => {
        await queryInterface.bulkDelete('roadMaps', {
          id: 'commentary',
        }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 9,
        }, { id: 'bawk-presale' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 10,
        }, { id: 'stadiums' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 11,
        }, { id: 'breeding' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 12,
        }, { id: 'bawk-races' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 13,
        }, { id: 'scale-marketing' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 14,
        }, { id: 'dex-listing' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 15,
        }, { id: 'land' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 16,
        }, { id: 'new-games' }, {
          transaction: t,
        });

        await queryInterface.bulkUpdate('roadMaps', {
          order: 17,
        }, { id: 'journey-continues' }, {
          transaction: t,
        });
      });
    });
  },
};
