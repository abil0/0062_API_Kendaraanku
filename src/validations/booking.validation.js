const { body } = require('express-validator');

exports.createBooking = [
  body('kendaraan_id')
    .isInt({ gt: 0 })
    .withMessage('ID kendaraan tidak valid.'),
  body('tgl_mulai')
    .trim()
    .isISO8601()
    .withMessage('Format tanggal mulai tidak valid (YYYY-MM-DD).'),
  body('tgl_selesai')
    .trim()
    .isISO8601()
    .withMessage('Format tanggal selesai tidak valid (YYYY-MM-DD).'),
  body('titik_ambil')
    .trim()
    .notEmpty()
    .isLength({ max: 150 })
    .withMessage('Titik pengambilan wajib diisi (maksimal 150 karakter).')
];

exports.updateStatus = [
  body('status')
    .trim()
    .toLowerCase()
    .isIn(['dikonfirmasi', 'ditolak', 'selesai'])
    .withMessage('Status tidak valid.')
];
