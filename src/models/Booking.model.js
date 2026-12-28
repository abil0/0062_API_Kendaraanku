const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define(
  'Booking',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true
    },
    kode: {
      type: DataTypes.STRING(12),
      allowNull: false,
      unique: true
    },
    user_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    kendaraan_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    tgl_mulai: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    tgl_selesai: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    titik_ambil: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    total_harga: {
      type: DataTypes.DECIMAL(12, 0),
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(15),
      allowNull: false,
      defaultValue: 'menunggu',
      validate: {
        isIn: [['menunggu', 'dikonfirmasi', 'ditolak', 'selesai', 'dibatalkan']]
      }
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
    tableName: 'booking',
    timestamps: false
  }
);

module.exports = Booking;
