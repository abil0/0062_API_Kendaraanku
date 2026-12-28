const bcrypt = require('bcryptjs');
const { db } = require('../models');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getRefreshExpiryDate
} = require('../utils/token');

function createError(message, statusCode, errors) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
}

class AuthService {
  static async register(data) {
    const t = await db.sequelize.transaction();
    try {
      const email = String(data.email || '').trim().toLowerCase();
      const existing = await db.User.findOne({
        where: db.sequelize.where(
          db.sequelize.fn('LOWER', db.sequelize.col('email')),
          email
        ),
        transaction: t
      });

      if (existing) {
        throw createError('Email sudah terdaftar.', 409, {
          email: 'Email sudah terdaftar.'
        });
      }

      const passwordHash = await bcrypt.hash(String(data.password), 10);
      const userRecord = await db.User.create(
        {
          nama: String(data.nama || '').trim(),
          email,
          password_hash: passwordHash,
          no_hp: String(data.no_hp || '').trim(),
          role: String(data.role || '').trim().toLowerCase()
        },
        { transaction: t }
      );

      const user = {
        id: userRecord.id,
        nama: userRecord.nama,
        email: userRecord.email,
        no_hp: userRecord.no_hp,
        role: userRecord.role,
        created_at: userRecord.created_at
      };

      const accessToken = signAccessToken(user);
      const refreshToken = signRefreshToken(user);

      await db.RefreshToken.create(
        {
          user_id: user.id,
          token_hash: hashToken(refreshToken),
          expires_at: getRefreshExpiryDate()
        },
        { transaction: t }
      );

      await t.commit();
      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        user
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async login(emailInput, password) {
    const email = String(emailInput || '').trim().toLowerCase();
    const row = await db.User.findOne({
      where: db.sequelize.where(
        db.sequelize.fn('LOWER', db.sequelize.col('email')),
        email
      )
    });

    if (!row) {
      throw createError('Email atau kata sandi salah.', 401);
    }

    const valid = await bcrypt.compare(String(password || ''), row.password_hash);
    if (!valid) {
      throw createError('Email atau kata sandi salah.', 401);
    }

    const user = {
      id: row.id,
      nama: row.nama,
      email: row.email,
      no_hp: row.no_hp,
      role: row.role,
      created_at: row.created_at
    };

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await db.RefreshToken.create({
      user_id: user.id,
      token_hash: hashToken(refreshToken),
      expires_at: getRefreshExpiryDate()
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user
    };
  }

  static async refresh(rawRefresh) {
    const tokenStr = String(rawRefresh || '').trim();
    if (!tokenStr) {
      throw createError('Refresh token wajib dikirim.', 401);
    }

    let payload;
    try {
      payload = verifyRefreshToken(tokenStr);
    } catch {
      throw createError('Refresh token tidak valid atau kedaluwarsa.', 401);
    }

    const t = await db.sequelize.transaction();
    try {
      const stored = await db.RefreshToken.findOne({
        where: { token_hash: hashToken(tokenStr) },
        transaction: t
      });

      if (!stored || stored.revoked || new Date(stored.expires_at) <= new Date()) {
        throw createError('Refresh token telah dicabut atau kedaluwarsa.', 401);
      }

      const userRecord = await db.User.findByPk(Number(payload.sub), {
        attributes: ['id', 'nama', 'email', 'no_hp', 'role', 'created_at'],
        transaction: t
      });
      if (!userRecord) {
        throw createError('Akun pengguna tidak ditemukan.', 401);
      }

      const user = userRecord.toJSON();
      const newAccessToken = signAccessToken(user);
      const newRefreshToken = signRefreshToken(user);

      await stored.update({ revoked: true }, { transaction: t });
      await db.RefreshToken.create(
        {
          user_id: user.id,
          token_hash: hashToken(newRefreshToken),
          expires_at: getRefreshExpiryDate()
        },
        { transaction: t }
      );

      await t.commit();
      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async logout(userId, rawRefresh) {
    const tokenStr = String(rawRefresh || '').trim();
    if (tokenStr) {
      await db.RefreshToken.update(
        { revoked: true },
        { where: { token_hash: hashToken(tokenStr), user_id: userId } }
      );
    }
    return { message: 'Berhasil keluar dari sesi.' };
  }

  static async getMe(userId) {
    const user = await db.User.findByPk(userId, {
      attributes: ['id', 'nama', 'email', 'no_hp', 'role', 'created_at']
    });
    if (!user) {
      throw createError('Profil pengguna tidak ditemukan.', 404);
    }
    return user.toJSON();
  }

  static async updateMe(userId, data) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw createError('Profil pengguna tidak ditemukan.', 404);
    }
    await user.update({
      nama: String(data.nama || '').trim(),
      no_hp: String(data.no_hp || '').trim()
    });
    return {
      id: user.id,
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp,
      role: user.role,
      created_at: user.created_at
    };
  }
}

module.exports = AuthService;
