const sequelize = require('../config/database');
const User = require('./User.model');
const Kendaraan = require('./Kendaraan.model');
const Booking = require('./Booking.model');
const Ulasan = require('./Ulasan.model');
const RencanaPerjalanan = require('./RencanaPerjalanan.model');
const PesanBantuan = require('./PesanBantuan.model');
const RefreshToken = require('./RefreshToken.model');

// Relasi antar entitas sesuai SRS Appendix A
User.hasMany(Kendaraan, { foreignKey: 'mitra_id', as: 'kendaraan' });
Kendaraan.belongsTo(User, { foreignKey: 'mitra_id', as: 'mitra' });

User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'wisatawan' });

Kendaraan.hasMany(Booking, { foreignKey: 'kendaraan_id', as: 'bookings' });
Booking.belongsTo(Kendaraan, { foreignKey: 'kendaraan_id', as: 'kendaraan' });

User.hasMany(Ulasan, { foreignKey: 'user_id', as: 'ulasan' });
Ulasan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Booking.hasOne(Ulasan, { foreignKey: 'booking_id', as: 'ulasan' });
Ulasan.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

User.hasMany(RencanaPerjalanan, { foreignKey: 'user_id', as: 'rencana_perjalanan' });
RencanaPerjalanan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Booking.hasMany(RencanaPerjalanan, { foreignKey: 'booking_id', as: 'rencana_perjalanan' });
RencanaPerjalanan.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

User.hasMany(PesanBantuan, { foreignKey: 'user_id', as: 'pesan_bantuan' });
PesanBantuan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refresh_tokens' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

const db = {
  sequelize,
  User,
  Kendaraan,
  Booking,
  Ulasan,
  RencanaPerjalanan,
  PesanBantuan,
  RefreshToken
};

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database Connected...');

    await sequelize.sync();
    console.log('Database Synchronized!');
  } catch (error) {
    console.error('Connection Error:', error.message);
  }
};

module.exports = { db, connectDB };
