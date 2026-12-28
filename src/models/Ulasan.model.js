const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ulasan = sequelize.define(
  'Ulasan',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    booking_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      unique: true
    },
    rating: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    komentar: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: 'ulasan',
    timestamps: false
  }
);

module.exports = Ulasan;
