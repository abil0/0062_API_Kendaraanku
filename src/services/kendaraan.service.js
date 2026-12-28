const { Op } = require('sequelize');
const { db } = require('../models');

function createError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

class KendaraanService {
  static async getAll(query, user) {
    const q = String(query.q || '').trim();
    const jenis = String(query.jenis || '').trim().toLowerCase();
    const mine = String(query.mine || '').toLowerCase() === 'true';

    const where = {};
    if (q) {
      where[Op.or] = [
        { nama: { [Op.iLike]: `%${q}%` } },
        { merek: { [Op.iLike]: `%${q}%` } }
      ];
    }
    if (jenis === 'mobil' || jenis === 'motor') {
      where.jenis = jenis;
    }
    if (mine && user.role === 'mitra') {
      where.mitra_id = user.id;
    }

    const rows = await db.Kendaraan.findAll({
      where,
      include: [
        {
          model: db.User,
          as: 'mitra',
          attributes: ['nama']
        }
      ],
      order: [
        ['updated_at', 'DESC'],
        ['id', 'DESC']
      ]
    });

    return rows.map((row) => {
      const json = row.toJSON();
      const mitraNama = json.mitra?.nama || null;
      delete json.mitra;
      return { ...json, mitra_nama: mitraNama };
    });
  }

  static async getById(id) {
    const row = await db.Kendaraan.findByPk(Number(id), {
      include: [
        {
          model: db.User,
          as: 'mitra',
          attributes: ['nama']
        }
      ]
    });

    if (!row) {
      throw createError('Kendaraan tidak ditemukan.', 404);
    }

    const ulasanRows = await db.Ulasan.findAll({
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['nama']
        },
        {
          model: db.Booking,
          as: 'booking',
          attributes: ['kode', 'kendaraan_id'],
          where: { kendaraan_id: Number(id) },
          include: [
            {
              model: db.Kendaraan,
              as: 'kendaraan',
              attributes: ['id', 'nama']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    const ulasan = ulasanRows.map((u) => {
      const j = u.toJSON();
      return {
        id: j.id,
        user_id: j.user_id,
        booking_id: j.booking_id,
        rating: j.rating,
        komentar: j.komentar,
        created_at: j.created_at,
        user_nama: j.user?.nama || null,
        booking_kode: j.booking?.kode || null,
        kendaraan_id: j.booking?.kendaraan?.id || Number(id),
        kendaraan_nama: j.booking?.kendaraan?.nama || row.nama
      };
    });

    const json = row.toJSON();
    const mitraNama = json.mitra?.nama || null;
    delete json.mitra;

    return {
      ...json,
      mitra_nama: mitraNama,
      ulasan
    };
  }

  static async create(userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const kendaraan = await db.Kendaraan.create(
        {
          mitra_id: userId,
          nama: String(body.nama || '').trim(),
          jenis: String(body.jenis || '').trim().toLowerCase(),
          merek: String(body.merek || '').trim(),
          tahun: Number(body.tahun),
          harga_per_hari: Number(body.harga_per_hari),
          status: String(body.status || 'tersedia').trim().toLowerCase(),
          deskripsi: String(body.deskripsi || '').trim(),
          spesifikasi:
            body.spesifikasi && typeof body.spesifikasi === 'object'
              ? body.spesifikasi
              : {},
          foto_url: body.foto_url ? String(body.foto_url).trim() : null,
          updated_at: new Date()
        },
        { transaction: t }
      );
      await t.commit();
      return kendaraan.toJSON();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async update(id, userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const kendaraan = await db.Kendaraan.findByPk(Number(id), { transaction: t });
      if (!kendaraan) {
        throw createError('Kendaraan tidak ditemukan.', 404);
      }
      if (Number(kendaraan.mitra_id) !== userId) {
        throw createError('Anda hanya dapat mengubah kendaraan milik sendiri.', 403);
      }

      await kendaraan.update(
        {
          nama: String(body.nama || '').trim(),
          jenis: String(body.jenis || '').trim().toLowerCase(),
          merek: String(body.merek || '').trim(),
          tahun: Number(body.tahun),
          harga_per_hari: Number(body.harga_per_hari),
          status: String(body.status || 'tersedia').trim().toLowerCase(),
          deskripsi: String(body.deskripsi || '').trim(),
          spesifikasi:
            body.spesifikasi && typeof body.spesifikasi === 'object'
              ? body.spesifikasi
              : {},
          foto_url: body.foto_url ? String(body.foto_url).trim() : null,
          updated_at: new Date()
        },
        { transaction: t }
      );

      await t.commit();
      return kendaraan.toJSON();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async delete(id, userId) {
    const t = await db.sequelize.transaction();
    try {
      const kendaraan = await db.Kendaraan.findByPk(Number(id), { transaction: t });
      if (!kendaraan) {
        throw createError('Kendaraan tidak ditemukan.', 404);
      }
      if (Number(kendaraan.mitra_id) !== userId) {
        throw createError('Anda hanya dapat menghapus kendaraan milik sendiri.', 403);
      }

      // SRS 3.6 REQ-KMK-7: kendaraan dengan pesanan menunggu atau dikonfirmasi tidak boleh dihapus
      const activeBooking = await db.Booking.findOne({
        where: {
          kendaraan_id: Number(id),
          status: { [Op.in]: ['menunggu', 'dikonfirmasi'] }
        },
        transaction: t
      });

      if (activeBooking) {
        throw createError(
          'Kendaraan tidak dapat dihapus karena masih memiliki pesanan berstatus Menunggu atau Dikonfirmasi.',
          409
        );
      }

      await kendaraan.destroy({ transaction: t });
      await t.commit();
      return { message: 'Kendaraan berhasil dihapus.' };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = KendaraanService;
