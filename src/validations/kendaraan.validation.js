const { body } = require('express-validator');

exports.upsertKendaraan = [
  body('nama').trim().notEmpty().withMessage('Nama kendaraan wajib diisi.'),
  body('jenis')
    .trim()
    .toLowerCase()
    .isIn(['mobil', 'motor'])
    .withMessage('Jenis harus mobil atau motor.'),
  body('merek').trim().notEmpty().withMessage('Merek wajib diisi.'),
  body('tahun')
    .isInt({ min: 1990, max: 2027 })
    .withMessage('Tahun harus 4 digit (1990 sampai 2027).'),
  body('harga_per_hari')
    .isFloat({ gt: 0 })
    .withMessage('Harga per hari harus lebih dari nol.'),
  body('status')
    .optional()
    .trim()
    .toLowerCase()
    .isIn(['tersedia', 'tidak_tersedia'])
    .withMessage('Status kendaraan tidak valid.')
];
