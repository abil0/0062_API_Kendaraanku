const { Op } = require('sequelize');
const { db } = require('../models');

function createError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

const REVIEW_INCLUDE = [
  {
    model: db.User,
    as: 'user',
    attributes: ['nama']
  },
  {
    model: db.Booking,
    as: 'booking',
    attributes: ['kode', 'kendaraan_id'],
    include: [
      {
        model: db.Kendaraan,
        as: 'kendaraan',
        attributes: ['id', 'nama']
      }
    ]
  }
];

function formatReview(row) {
  const j = row.toJSON();
  return {
    id: j.id,
    user_id: j.user_id,
    booking_id: j.booking_id,
    rating: j.rating,
    komentar: j.komentar,
    created_at: j.created_at,
    user_nama: j.user?.nama || null,
    booking_kode: j.booking?.kode || null,
    kendaraan_id: j.booking?.kendaraan?.id || j.booking?.kendaraan_id || null,
    kendaraan_nama: j.booking?.kendaraan?.nama || null
  };
}

async function getReviewDetail(id, transaction = null) {
  const row = await db.Ulasan.findByPk(Number(id), {
    include: REVIEW_INCLUDE,
    transaction
  });
  return row ? formatReview(row) : null;
}

class UlasanService {
  static async getAll(query, user) {
    const q = String(query.q || '').trim();
    const kendaraanId = query.kendaraan_id ? Number(query.kendaraan_id) : null;
    const onlyMine = String(query.mine || '').toLowerCase() === 'true';

    const where = {};
    if (onlyMine) {
      where.user_id = user.id;
    }

    const include = REVIEW_INCLUDE.map((inc) => {
      if (inc.as === 'booking' && kendaraanId) {
        return { ...inc, where: { kendaraan_id: kendaraanId } };
      }
      return inc;
    });

    const rows = await db.Ulasan.findAll({
      where,
      include,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC']
      ]
    });

    let results = rows.map(formatReview);
    if (q) {
      const lower = q.toLowerCase();
      results = results.filter(
        (r) =>
          (r.komentar || '').toLowerCase().includes(lower) ||
          (r.kendaraan_nama || '').toLowerCase().includes(lower)
      );
    }
    return results;
  }

  static async create(userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const bookingId = Number(body.booking_id);
      const booking = await db.Booking.findByPk(bookingId, { transaction: t });
      if (!booking) {
        throw createError('Pesanan tidak ditemukan.', 404);
      }
      if (Number(booking.user_id) !== userId) {
        throw createError('Anda hanya dapat mengulas pesanan milik sendiri.', 403);
      }
      if (booking.status !== 'selesai') {
        throw createError('Ulasan hanya dapat ditulis untuk pesanan berstatus Selesai.', 409);
      }

      const created = await db.Ulasan.create(
        {
          user_id: userId,
          booking_id: bookingId,
          rating: Number(body.rating),
          komentar: String(body.komentar || '').trim()
        },
        { transaction: t }
      );

      const detail = await getReviewDetail(created.id, t);
      await t.commit();
      return detail;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async update(id, userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const existing = await db.Ulasan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Ulasan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat mengubah ulasan milik sendiri.', 403);
      }

      await existing.update(
        {
          rating: Number(body.rating),
          komentar: String(body.komentar || '').trim()
        },
        { transaction: t }
      );

      const detail = await getReviewDetail(id, t);
      await t.commit();
      return detail;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async delete(id, userId) {
    const t = await db.sequelize.transaction();
    try {
      const existing = await db.Ulasan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Ulasan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat menghapus ulasan milik sendiri.', 403);
      }

      await existing.destroy({ transaction: t });
      await t.commit();
      return { message: 'Ulasan berhasil dihapus.' };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = UlasanService;
