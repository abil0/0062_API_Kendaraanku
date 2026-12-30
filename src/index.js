const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { env, assertRequiredEnv } = require('./config/env');
const { connectDB, db } = require('./models');
const routes = require('./routes/v1');
const errorMiddleware = require('./middlewares/error.middleware');

assertRequiredEnv();

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => {
  return res.status(200).json({
    status: 'UP',
    service: 'kendaraanku-api',
    message: 'Kendaraanku API is running',
    health: '/health',
    api: '/api/v1'
  });
});

app.get('/health', async (_req, res) => {
  try {
    await db.sequelize.authenticate();
    return res.status(200).json({
      status: 'UP',
      service: 'kendaraanku-api',
      message: 'Server and Database are running smoothly',
      timestamp: new Date().toISOString(),
      database: 'Connected'
    });
  } catch (error) {
    return res.status(503).json({
      status: 'DOWN',
      service: 'kendaraanku-api',
      message: 'Database connection failed',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Mount di /api/v1 (mengikuti pola referensi) dan / (kompatibilitas langsung dengan aplikasi Android)
app.use('/api/v1', routes);
app.use('/', routes);

app.use((_req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

app.use(errorMiddleware);

connectDB();

const PORT = env.port;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
