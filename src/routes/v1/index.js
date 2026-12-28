const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const meRoutes = require('./me.routes');
const kendaraanRoutes = require('./kendaraan.routes');
const bookingRoutes = require('./booking.routes');
const ulasanRoutes = require('./ulasan.routes');
const rencanaRoutes = require('./rencana.routes');
const bantuanRoutes = require('./bantuan.routes');

router.use('/auth', authRoutes);
router.use('/me', meRoutes);
router.use('/kendaraan', kendaraanRoutes);
router.use('/booking', bookingRoutes);
router.use('/ulasan', ulasanRoutes);
router.use('/rencana', rencanaRoutes);
router.use('/bantuan', bantuanRoutes);

module.exports = router;
