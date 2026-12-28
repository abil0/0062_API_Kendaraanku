const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PesanBantuan = sequelize.define(
  'PesanBantuan',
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
    subjek: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    isi: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'terkirim'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: 'pesan_bantuan',
    timestamps: false
  }
);

module.exports = PesanBantuan;
