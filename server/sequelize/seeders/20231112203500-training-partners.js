const csvToJson = require('convert-csv-to-json');
const path = require('path');
const fs = require('fs');

const mapTrainingAbilities = (trainingPartnerId, rawAbility) => {
  const groupedAbilities = {};
  Object.entries(rawAbility).forEach(([rawKey, value]) => {
    const [key, index] = rawKey.split('_');
    if (groupedAbilities[index]) {
      groupedAbilities[index][key] = value;
    } else {
      groupedAbilities[index] = {
        [key]: value,
      };
    }
  });

  return Object.values(groupedAbilities).filter((abilityInput) => {
    // filter out all null values
    const isNotAllNull = !Object.values(abilityInput).every(val => !val);
    return isNotAllNull;
  }).map((abilityInput) => {
    const {
      ability,
      startStrength,
      startLevel,
      levelUp,
    } = abilityInput;

    if (!ability || !startStrength || !startLevel) {
      throw new Error(`rawAbility: ${JSON.stringify(rawAbility)} has some null values partially`);
    }

    return {
      trainingPartnerId,
      name: ability,
      startStrength,
      startLevel,
      levelUp,
    };
  });
};

const mapTrainingPartners = (inputs) => {
  return inputs.map((input) => {
    const {
      ID,
      name,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      image,
      uniqueName,
      rarity,
      speciality,
      currentMaxLevel,
      finalMaxLevel,
      speedAppearance,
      staminaAppearance,
      cluckAppearance,
      intelligenceAppearance,
      talentAppearance,
      ...ability
    } = input;

    const trainingPartner = {
      id: ID,
      name,
      skinName: uniqueName,
      rarity,
      speciality,
      currentMaxLevel,
      finalMaxLevel,
      speedAppearance,
      staminaAppearance,
      cluckAppearance,
      intelligenceAppearance,
      talentAppearance,
      trainingAbilities: mapTrainingAbilities(ID, ability),
    };

    return trainingPartner;
  });
};

module.exports = {
  // eslint-disable-next-line no-unused-vars
  up: async (queryInterface, Sequelize) => {
    const inputFilePath = path.resolve(__dirname, '../baseData/training-partners.csv');
    if (!fs.existsSync(inputFilePath)) {
      throw new Error('Please get the csv file for training partner seeds');
    }

    const json = csvToJson.supportQuotedField(true).fieldDelimiter(',').getJsonFromCsv(inputFilePath);
    // convert "" to null
    const inputs = JSON.parse(
      JSON.stringify(
        json,
        (key, value) => (value === '' ? null : value),
        2,
      ),
    );

    const trainingPartners = mapTrainingPartners(inputs);

    await queryInterface.sequelize.transaction(async (t) => {
      for (const trainingPartner of trainingPartners) {
        const { trainingAbilities, ...rest } = trainingPartner;
        await queryInterface.bulkInsert('trainingPartners', [rest], {
          transaction: t,
        });
        await queryInterface.bulkInsert('trainingAbilities', trainingAbilities, {
          transaction: t,
        });
      }
    });
  },

  // eslint-disable-next-line no-unused-vars
  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.bulkDelete('userWalletTrainingPartners', {}, {
        transaction: t,
        truncate: true,
      });
      await queryInterface.bulkDelete('trainingAbilities', {}, {
        transaction: t,
        truncate: true,
      });
      await queryInterface.bulkDelete('trainingPartners', {}, {
        transaction: t,
      });
    });
  },
};
