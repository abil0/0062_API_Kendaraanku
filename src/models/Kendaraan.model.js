const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Kendaraan = sequelize.define(
  'Kendaraan',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true
    },
    mitra_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    jenis: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: {
        isIn: [['mobil', 'motor']]
      }
    },
    merek: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    tahun: {
      type: DataTypes.SMALLINT,
      allowNull: false
    },
    harga_per_hari: {
      type: DataTypes.DECIMAL(12, 0),
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'tersedia',
      validate: {
        isIn: [['tersedia', 'tidak_tersedia']]
      }
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: ''
    },
    spesifikasi: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {}
    },
    foto_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: 'kendaraan',
    timestamps: false
  }
);

module.exports = Kendaraan;
