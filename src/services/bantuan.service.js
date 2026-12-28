const { Op } = require('sequelize');
const { db } = require('../models');

function createError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

class BantuanService {
  static async getAll(query, userId) {
    const q = String(query.q || '').trim();
    const where = { user_id: userId };
    if (q) {
      where[Op.or] = [
        { subjek: { [Op.iLike]: `%${q}%` } },
        { isi: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const rows = await db.PesanBantuan.findAll({
      where,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC']
      ]
    });
    return rows.map((row) => row.toJSON());
  }

  static async create(userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const created = await db.PesanBantuan.create(
        {
          user_id: userId,
          subjek: String(body.subjek || '').trim(),
          isi: String(body.isi || '').trim(),
          status: 'terkirim'
        },
        { transaction: t }
      );
      await t.commit();
      return created.toJSON();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async update(id, userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const existing = await db.PesanBantuan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Pesan bantuan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat mengubah pesan milik sendiri.', 403);
      }

      await existing.update(
        {
          subjek: String(body.subjek || '').trim(),
          isi: String(body.isi || '').trim()
        },
        { transaction: t }
      );

      await t.commit();
      return existing.toJSON();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async delete(id, userId) {
    const t = await db.sequelize.transaction();
    try {
      const existing = await db.PesanBantuan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Pesan bantuan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat menghapus pesan milik sendiri.', 403);
      }

      await existing.destroy({ transaction: t });
      await t.commit();
      return { message: 'Pesan bantuan berhasil dihapus.' };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = BantuanService;
