const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RencanaPerjalanan = sequelize.define(
  'RencanaPerjalanan',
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
      allowNull: true
    },
    judul: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    tanggal: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    destinasi: {
      type: DataTypes.JSONB,
      allowNull: false
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: 'rencana_perjalanan',
    timestamps: false
  }
);

module.exports = RencanaPerjalanan;
