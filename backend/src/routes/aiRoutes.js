const express = require('express');
const aiController = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { validateRequest } = require('../middleware/validateRequest');
const {
  simplifyTextSchema,
  suggestResponseSchema,
  translateTextSchema,
} = require('../validators/aiValidators');

const router = express.Router();

router.use(aiRateLimiter);

router.post(
  '/simplify',
  optionalAuth,
  validateRequest({ body: simplifyTextSchema }),
  aiController.simplifyText
);

router.post(
  '/translate',
  validateRequest({ body: translateTextSchema }),
  aiController.translateText
);

router.post(
  '/suggest-response',
  validateRequest({ body: suggestResponseSchema }),
  aiController.suggestResponses
);

module.exports = router;
