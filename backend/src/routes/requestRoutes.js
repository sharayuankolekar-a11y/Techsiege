const express = require('express');
const requestController = require('../controllers/requestController');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { validateRequest } = require('../middleware/validateRequest');
const {
  clarifyRequestSchema,
  createRequestSchema,
  listRequestsQuerySchema,
  requestIdParamSchema,
  respondRequestSchema,
} = require('../validators/requestValidators');

const router = express.Router();

router.get(
  '/',
  validateRequest({ query: listRequestsQuerySchema }),
  requestController.getAllRequests
);

router.post(
  '/',
  validateRequest({ body: createRequestSchema }),
  requestController.createRequest
);

router.post('/reset', requestController.resetDemoSession);

router.get(
  '/:id',
  validateRequest({ params: requestIdParamSchema }),
  requestController.getRequest
);

router.patch(
  '/:id/respond',
  validateRequest({ params: requestIdParamSchema, body: respondRequestSchema }),
  requestController.respondToRequest
);

router.post(
  '/:id/confirm',
  validateRequest({ params: requestIdParamSchema }),
  requestController.confirmRequestUnderstanding
);

router.post(
  '/:id/clarify',
  validateRequest({ params: requestIdParamSchema, body: clarifyRequestSchema }),
  requestController.clarifyRequest
);

router.post(
  '/:id/simplify',
  aiRateLimiter,
  validateRequest({ params: requestIdParamSchema }),
  requestController.simplifyRequestResponse
);

router.delete(
  '/:id',
  validateRequest({ params: requestIdParamSchema }),
  requestController.deleteRequest
);

module.exports = router;
