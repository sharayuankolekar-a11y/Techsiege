const express = require('express');
const requestController = require('../controllers/requestController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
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

// Every communication request endpoint requires a verified Supabase session
// belonging to one of the authorised demo roles.
router.use(requireAuth);

router.get(
  '/',
  validateRequest({ query: listRequestsQuerySchema }),
  requestController.getAllRequests
);

router.post(
  '/',
  requireRole('patient'),
  validateRequest({ body: createRequestSchema }),
  requestController.createRequest
);

router.post('/reset', requireRole('staff'), requestController.resetDemoSession);

router.get(
  '/:id',
  validateRequest({ params: requestIdParamSchema }),
  requestController.getRequest
);

router.patch(
  '/:id/respond',
  requireRole('staff'),
  validateRequest({ params: requestIdParamSchema, body: respondRequestSchema }),
  requestController.respondToRequest
);

router.post(
  '/:id/confirm',
  requireRole('patient'),
  validateRequest({ params: requestIdParamSchema }),
  requestController.confirmRequestUnderstanding
);

router.post(
  '/:id/repeat',
  requireRole('patient'),
  validateRequest({ params: requestIdParamSchema }),
  requestController.repeatRequestResponse
);

router.post(
  '/:id/clarify',
  requireRole('patient'),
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
