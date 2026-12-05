const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const { env } = require('./config/env');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { apiRateLimiter } = require('./middleware/rateLimiter');
const apiRoutes = require('./routes');

const app = express();

// Security HTTP headers
app.use(helmet());

// Restrict CORS to configured local/production frontend origins
app.use(
  cors({
    origin(origin, callback) {
      // Allow tools without Origin header (e.g. curl, Postman, server-to-server)
      if (!origin) {
        return callback(null, true);
      }
      const normalizedOrigin = origin.trim().replace(/\/+$/, '');
      if (env.clientOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Blocked request from origin: ${normalizedOrigin}`);
      return callback(new Error(`CORS blocked for origin: ${normalizedOrigin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

// Parse JSON request bodies with a safe size cap
app.use(express.json({ limit: '64kb' }));

// Global API rate limiting
app.use('/api', apiRateLimiter);

// Mount API routes
app.use('/api', apiRoutes);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
