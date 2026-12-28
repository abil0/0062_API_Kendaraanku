const { body } = require('express-validator');

exports.createUlasan = [
  body('booking_id')
    .isInt({ gt: 0 })
    .withMessage('ID pesanan tidak valid.'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating wajib bernilai 1 sampai 5.'),
  body('komentar')
    .trim()
    .notEmpty()
    .isLength({ max: 500 })
    .withMessage('Komentar wajib diisi (maksimal 500 karakter).')
];

exports.updateUlasan = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating wajib bernilai 1 sampai 5.'),
  body('komentar')
    .trim()
    .notEmpty()
    .isLength({ max: 500 })
    .withMessage('Komentar wajib diisi (maksimal 500 karakter).')
];
