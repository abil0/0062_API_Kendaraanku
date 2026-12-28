const { body } = require('express-validator');

exports.register = [
  body('nama')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama lengkap harus 2 sampai 100 karakter.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Format email tidak valid.')
    .normalizeEmail(),
  body('no_hp')
    .trim()
    .matches(/^[0-9]{10,13}$/)
    .withMessage('Nomor HP harus 10 sampai 13 digit angka.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Kata sandi minimal 8 karakter.'),
  body('role')
    .trim()
    .toLowerCase()
    .isIn(['wisatawan', 'mitra'])
    .withMessage('Peran hanya boleh wisatawan atau mitra.')
];

exports.login = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Format email tidak valid.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Kata sandi wajib diisi.')
];

exports.updateMe = [
  body('nama')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama lengkap harus 2 sampai 100 karakter.'),
  body('no_hp')
    .trim()
    .matches(/^[0-9]{10,13}$/)
    .withMessage('Nomor HP harus 10 sampai 13 digit angka.')
];
