const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const apiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests from this client. Please try again shortly.',
    },
  },
});

const aiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.aiRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AI_RATE_LIMIT_EXCEEDED',
      message: 'Too many AI requests. Please wait a moment before trying again.',
    },
  },
});

module.exports = {
  apiRateLimiter,
  aiRateLimiter,
};
