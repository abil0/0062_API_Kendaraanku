const { body } = require('express-validator');

exports.upsertBantuan = [
  body('subjek')
    .trim()
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage('Subjek wajib diisi (maksimal 100 karakter).'),
  body('isi')
    .trim()
    .notEmpty()
    .withMessage('Isi pesan wajib diisi.')
];
