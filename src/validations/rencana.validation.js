const { body } = require('express-validator');

exports.upsertRencana = [
  body('judul')
    .trim()
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage('Judul rencana wajib diisi (maksimal 100 karakter).'),
  body('tanggal')
    .trim()
    .isISO8601()
    .withMessage('Tanggal perjalanan wajib diisi (YYYY-MM-DD).'),
  body('destinasi')
    .isArray({ min: 1 })
    .withMessage('Daftar destinasi minimal berisi 1 tujuan.')
];
