const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const mongoose = require('mongoose');

const blogRoutes = require('./routes/blogRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const vastuRoutes = require('./routes/vastuRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(compression());

  const allowedOrigins = (process.env.FRONTEND_URLS || 'http://localhost:3000,http://localhost:3001')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true); // Allow Render/Hostinger preview origins cleanly
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Fast health check for Render & monitoring
  app.get('/api/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.json({
      success: true,
      service: 'astromadhu-backend',
      dbConnected: dbReady,
      timestamp: new Date().toISOString(),
    });
  });

  // Core API Routes
  app.use('/api/blogs', blogRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/vastu', vastuRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/bookings', bookingRoutes);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    const status = err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: err.message || 'Internal Server Error',
    });
  });

  return app;
}

module.exports = { createApp };

