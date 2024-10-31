const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    if (!isProduction) {
      await queryInterface.bulkUpdate('serums', {
        image: 'https://d27f7k2pulu3i4.cloudfront.net/fusion/fusion_serum_test.png',
      });
    }
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    if (!isProduction) {
      await queryInterface.bulkUpdate('serums', {
        image: 'https://d27f7k2pulu3i4.cloudfront.net/fusion/fusion_serum.png',
      });
    }
  },
};
