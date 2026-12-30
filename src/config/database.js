const { Sequelize } = require('sequelize');
require('dotenv').config();

const useSsl = process.env.DB_SSL !== 'false';
const dialectOptions = useSsl
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  : {};

const sequelizeOptions = {
  dialect: 'postgres',
  dialectModule: require('pg'),
  logging: false,
  dialectOptions,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, sequelizeOptions)
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        ...sequelizeOptions,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432)
      }
    );

module.exports = sequelize;
