const { Op } = require('sequelize');
const { db } = require('../models');
const { generateBookingCode } = require('../utils/bookingCode');

function createError(message, statusCode, errors) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
}

function calcInclusiveDays(tglMulai, tglSelesai) {
  const start = new Date(`${tglMulai}T00:00:00Z`);
  const end = new Date(`${tglSelesai}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diff = Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1;
  return diff >= 1 ? diff : null;
}

function isBeforeToday(isoDate) {
  const todayIso = new Date().toISOString().slice(0, 10);
  return isoDate < todayIso;
}

const BOOKING_INCLUDE = [
  {
    model: db.Kendaraan,
    as: 'kendaraan',
    attributes: ['nama', 'jenis', 'merek', 'harga_per_hari', 'mitra_id']
  },
  {
    model: db.User,
    as: 'wisatawan',
    attributes: ['nama']
  },
  {
    model: db.Ulasan,
    as: 'ulasan',
    attributes: ['id'],
    required: false
  }
];

function formatBooking(row) {
  const j = row.toJSON();
  return {
    id: j.id,
    kode: j.kode,
    user_id: j.user_id,
    kendaraan_id: j.kendaraan_id,
    tgl_mulai: j.tgl_mulai,
    tgl_selesai: j.tgl_selesai,
    titik_ambil: j.titik_ambil,
    total_harga: j.total_harga,
    status: j.status,
    catatan: j.catatan,
    created_at: j.created_at,
    kendaraan_nama: j.kendaraan?.nama || null,
    kendaraan_jenis: j.kendaraan?.jenis || null,
    kendaraan_merek: j.kendaraan?.merek || null,
    harga_per_hari: j.kendaraan?.harga_per_hari || null,
    mitra_id: j.kendaraan?.mitra_id || null,
    wisatawan_nama: j.wisatawan?.nama || null,
    has_ulasan: Boolean(j.ulasan)
  };
}

async function hasConfirmedOverlap(kendaraanId, tglMulai, tglSelesai, excludeBookingId = null, transaction = null) {
  const where = {
    kendaraan_id: kendaraanId,
    status: 'dikonfirmasi',
    tgl_mulai: { [Op.lte]: tglSelesai },
    tgl_selesai: { [Op.gte]: tglMulai }
  };
  if (excludeBookingId) {
    where.id = { [Op.ne]: excludeBookingId };
  }
  const overlap = await db.Booking.findOne({ where, transaction });
  return Boolean(overlap);
}

async function getBookingDetail(id, transaction = null) {
  const row = await db.Booking.findByPk(Number(id), {
    include: BOOKING_INCLUDE,
    transaction
  });
  return row ? formatBooking(row) : null;
}

class BookingService {
  static async getAll(query, user) {
    const q = String(query.q || '').trim();
    const status = String(query.status || '').trim().toLowerCase();

    const where = {};
    if (user.role === 'wisatawan') {
      where.user_id = user.id;
    }
    if (q) {
      where.kode = { [Op.iLike]: `%${q}%` };
    }
    if (['menunggu', 'dikonfirmasi', 'ditolak', 'selesai', 'dibatalkan'].includes(status)) {
      where.status = status;
    }

    const include = BOOKING_INCLUDE.map((inc) => {
      if (inc.as === 'kendaraan' && user.role === 'mitra') {
        return { ...inc, where: { mitra_id: user.id } };
      }
      return inc;
    });

    const rows = await db.Booking.findAll({
      where,
      include,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC']
      ]
    });

    return rows.map(formatBooking);
  }

  static async getById(id, user) {
    const row = await getBookingDetail(id);
    if (!row) {
      throw createError('Pesanan tidak ditemukan.', 404);
    }
    const isTouristOwner = user.role === 'wisatawan' && Number(row.user_id) === user.id;
    const isPartnerOwner = user.role === 'mitra' && Number(row.mitra_id) === user.id;
    if (!isTouristOwner && !isPartnerOwner) {
      throw createError('Anda tidak berhak melihat pesanan ini.', 403);
    }
    return row;
  }

  static async create(userId, body) {
    const kendaraanId = Number(body.kendaraan_id);
    const tglMulai = String(body.tgl_mulai || '').trim().slice(0, 10);
    const tglSelesai = String(body.tgl_selesai || '').trim().slice(0, 10);
    const titikAmbil = String(body.titik_ambil || '').trim();
    const catatan = body.catatan ? String(body.catatan).trim() : null;

    const errors = {};
    if (!tglMulai || isBeforeToday(tglMulai)) {
      errors.tgl_mulai = 'Tanggal mulai tidak boleh sebelum hari ini.';
    }
    const days = calcInclusiveDays(tglMulai, tglSelesai);
    if (!days) {
      errors.tgl_selesai = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
    }
    if (Object.keys(errors).length > 0) {
      throw createError('Validasi pesanan gagal.', 400, errors);
    }

    const t = await db.sequelize.transaction();
    try {
      const kendaraan = await db.Kendaraan.findByPk(kendaraanId, { transaction: t });
      if (!kendaraan) {
        throw createError('Kendaraan tidak ditemukan.', 404);
      }
      if (kendaraan.status !== 'tersedia') {
        throw createError('Kendaraan sedang tidak tersedia untuk dipesan.', 409);
      }

      if (await hasConfirmedOverlap(kendaraanId, tglMulai, tglSelesai, null, t)) {
        throw createError(
          'Tanggal sewa bentrok dengan pesanan lain yang sudah dikonfirmasi pada kendaraan ini.',
          409
        );
      }

      const totalHarga = Number(kendaraan.harga_per_hari) * days;
      const created = await db.Booking.create(
        {
          kode: generateBookingCode(),
          user_id: userId,
          kendaraan_id: kendaraanId,
          tgl_mulai: tglMulai,
          tgl_selesai: tglSelesai,
          titik_ambil: titikAmbil,
          total_harga: totalHarga,
          status: 'menunggu',
          catatan
        },
        { transaction: t }
      );

      const detail = await getBookingDetail(created.id, t);
      await t.commit();
      return detail;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async updateByTourist(id, userId, body) {
    const t = await db.sequelize.transaction();
    try {
      const booking = await getBookingDetail(id, t);
      if (!booking) {
        throw createError('Pesanan tidak ditemukan.', 404);
      }
      if (Number(booking.user_id) !== userId) {
        throw createError('Anda hanya dapat mengubah pesanan milik sendiri.', 403);
      }
      if (booking.status !== 'menunggu') {
        throw createError(
          'Pesanan hanya dapat diubah atau dibatalkan saat status masih Menunggu.',
          409
        );
      }

      if (String(body.status || '').toLowerCase() === 'dibatalkan') {
        await db.Booking.update(
          { status: 'dibatalkan' },
          { where: { id: Number(id) }, transaction: t }
        );
        const updated = await getBookingDetail(id, t);
        await t.commit();
        return updated;
      }

      const tglMulai = String(body.tgl_mulai || '').trim().slice(0, 10);
      const tglSelesai = String(body.tgl_selesai || '').trim().slice(0, 10);
      const titikAmbil = String(body.titik_ambil || '').trim();
      const catatan = body.catatan ? String(body.catatan).trim() : null;

      const errors = {};
      if (!tglMulai || isBeforeToday(tglMulai)) {
        errors.tgl_mulai = 'Tanggal mulai tidak boleh sebelum hari ini.';
      }
      const days = calcInclusiveDays(tglMulai, tglSelesai);
      if (!days) {
        errors.tgl_selesai = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
      }
      if (!titikAmbil || titikAmbil.length > 150) {
        errors.titik_ambil = 'Titik pengambilan wajib diisi (maksimal 150 karakter).';
      }
      if (Object.keys(errors).length > 0) {
        throw createError('Validasi perubahan pesanan gagal.', 400, errors);
      }

      if (await hasConfirmedOverlap(booking.kendaraan_id, tglMulai, tglSelesai, Number(id), t)) {
        throw createError(
          'Tanggal baru bentrok dengan pesanan lain yang sudah dikonfirmasi pada kendaraan ini.',
          409
        );
      }

      const totalHarga = Number(booking.harga_per_hari) * days;
      await db.Booking.update(
        {
          tgl_mulai: tglMulai,
          tgl_selesai: tglSelesai,
          titik_ambil: titikAmbil,
          total_harga: totalHarga,
          catatan
        },
        { where: { id: Number(id) }, transaction: t }
      );

      const updated = await getBookingDetail(id, t);
      await t.commit();
      return updated;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async updateStatusByPartner(id, userId, nextStatusInput) {
    const nextStatus = String(nextStatusInput || '').trim().toLowerCase();
    const t = await db.sequelize.transaction();
    try {
      const booking = await getBookingDetail(id, t);
      if (!booking) {
        throw createError('Pesanan tidak ditemukan.', 404);
      }
      if (Number(booking.mitra_id) !== userId) {
        throw createError(
          'Hanya mitra pemilik kendaraan yang dapat mengubah status pesanan ini.',
          403
        );
      }

      const validTransitions = {
        menunggu: ['dikonfirmasi', 'ditolak'],
        dikonfirmasi: ['selesai']
      };
      const allowed = validTransitions[booking.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw createError(
          `Perpindahan status dari ${booking.status} ke ${nextStatus} tidak diizinkan.`,
          409
        );
      }

      if (nextStatus === 'dikonfirmasi') {
        const startIso = String(booking.tgl_mulai).slice(0, 10);
        const endIso = String(booking.tgl_selesai).slice(0, 10);
        if (await hasConfirmedOverlap(booking.kendaraan_id, startIso, endIso, Number(id), t)) {
          throw createError(
            'Konfirmasi ditolak karena tanggal bentrok dengan pesanan Dikonfirmasi lain pada kendaraan ini.',
            409
          );
        }
      }

      await db.Booking.update(
        { status: nextStatus },
        { where: { id: Number(id) }, transaction: t }
      );
      const updated = await getBookingDetail(id, t);
      await t.commit();
      return updated;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  static async deleteByTourist(id, userId) {
    const t = await db.sequelize.transaction();
    try {
      const booking = await db.Booking.findByPk(Number(id), { transaction: t });
      if (!booking) {
        throw createError('Pesanan tidak ditemukan.', 404);
      }
      if (Number(booking.user_id) !== userId) {
        throw createError('Anda hanya dapat menghapus pesanan milik sendiri.', 403);
      }
      if (booking.status !== 'dibatalkan' && booking.status !== 'ditolak') {
        throw createError(
          'Penghapusan permanen hanya diperbolehkan untuk pesanan berstatus Dibatalkan atau Ditolak.',
          409
        );
      }

      await booking.destroy({ transaction: t });
      await t.commit();
      return { message: 'Pesanan berhasil dihapus permanen.' };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = BookingService;
