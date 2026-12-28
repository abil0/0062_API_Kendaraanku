const errorMiddleware = (err, _req, res, _next) => {
  const pgCode = err?.original?.code || err?.parent?.code || err?.code;

  if (pgCode === '23P01') {
    return res.status(409).json({
      success: false,
      message: 'Tanggal pesanan bentrok dengan pesanan lain yang sudah dikonfirmasi pada kendaraan ini.'
    });
  }
  if (pgCode === '23505' || err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Data yang dikirim sudah terdaftar.'
    });
  }
  if (pgCode === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Format parameter atau data tidak valid.'
    });
  }

  const status = err.statusCode || 500;
  const message =
    status >= 500
      ? 'Terjadi gangguan pada server. Silakan coba lagi.'
      : err.message || 'Permintaan tidak dapat diproses.';

  if (status >= 500) {
    console.error('Server error:', err.message);
  }

  return res.status(status).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {})
  });
};

module.exports = errorMiddleware;
