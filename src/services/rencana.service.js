const { db } = require('../models');

function createError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

const PLAN_INCLUDE = [
  {
    model: db.Booking,
    as: 'booking',
    attributes: ['kode'],
    required: false,
    include: [
      {
        model: db.Kendaraan,
        as: 'kendaraan',
        attributes: ['nama'],
        required: false
      }
    ]
  }
];

function formatPlan(row) {
  const j = row.toJSON();
  return {
    id: j.id,
    user_id: j.user_id,
    booking_id: j.booking_id,
    judul: j.judul,
    tanggal: j.tanggal,
    destinasi: j.destinasi,
    catatan: j.catatan,
    created_at: j.created_at,
    booking_kode: j.booking?.kode || null,
    kendaraan_nama: j.booking?.kendaraan?.nama || null
  };
}

async function getPlanDetail(id, transaction = null) {
  const row = await db.RencanaPerjalanan.findByPk(Number(id), {
    include: PLAN_INCLUDE,
    transaction
  });
  return row ? formatPlan(row) : null;
}

class RencanaService {
  static async getAll(query, userId) {
    const q = String(query.q || '').trim().toLowerCase();

    const rows = await db.RencanaPerjalanan.findAll({
      where: { user_id: userId },
      include: PLAN_INCLUDE,
      order: [
        ['tanggal', 'ASC'],
        ['id', 'ASC']
      ]
    });

    let results = rows.map(formatPlan);
    if (q) {
      results = results.filter(
        (r) =>
          (r.judul || '').toLowerCase().includes(q) ||
          JSON.stringify(r.destinasi || []).toLowerCase().includes(q)
      );
    }
    return results;
  }

  static async create(userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const destinasi = Array.isArray(body.destinasi)
        ? body.destinasi.map((d) => String(d || '').trim()).filter(Boolean)
        : [];
      if (destinasi.length < 1) {
        throw createError('Daftar destinasi minimal berisi 1 tujuan.', 400);
      }

      const created = await db.RencanaPerjalanan.create(
        {
          user_id: userId,
          booking_id: body.booking_id ? Number(body.booking_id) : null,
          judul: String(body.judul || '').trim(),
          tanggal: String(body.tanggal || '').trim().slice(0, 10),
          destinasi,
          catatan: body.catatan ? String(body.catatan).trim() : null
        },
        { transaction: t }
      );

      const detail = await getPlanDetail(created.id, t);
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
      const existing = await db.RencanaPerjalanan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Rencana perjalanan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat mengubah rencana milik sendiri.', 403);
      }

      const destinasi = Array.isArray(body.destinasi)
        ? body.destinasi.map((d) => String(d || '').trim()).filter(Boolean)
        : [];
      if (destinasi.length < 1) {
        throw createError('Daftar destinasi minimal berisi 1 tujuan.', 400);
      }

      await existing.update(
        {
          booking_id: body.booking_id ? Number(body.booking_id) : null,
          judul: String(body.judul || '').trim(),
          tanggal: String(body.tanggal || '').trim().slice(0, 10),
          destinasi,
          catatan: body.catatan ? String(body.catatan).trim() : null
        },
        { transaction: t }
      );

      const detail = await getPlanDetail(id, t);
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
      const existing = await db.RencanaPerjalanan.findByPk(Number(id), { transaction: t });
      if (!existing) {
        throw createError('Rencana perjalanan tidak ditemukan.', 404);
      }
      if (Number(existing.user_id) !== userId) {
        throw createError('Anda hanya dapat menghapus rencana milik sendiri.', 403);
      }

      await existing.destroy({ transaction: t });
      await t.commit();
      return { message: 'Rencana perjalanan berhasil dihapus.' };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = RencanaService;
