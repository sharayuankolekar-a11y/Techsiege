const authService = require('../services/authService');
const { AppError } = require('../utils/appError');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return '';
  }
  return header.slice(7).trim();
}

async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError(
        'Authentication required. Please sign in with Google.',
        401,
        'AUTH_REQUIRED'
      );
    }

    const requiredRole =
      typeof req.query?.requiredRole === 'string'
        ? req.query.requiredRole.trim().toLowerCase()
        : '';

    const user = await authService.authenticateRequestToken(token, {
      requiredRole: requiredRole === 'staff' ? 'staff' : null,
    });
    req.user = user;
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}

async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      req.accessToken = '';
      return next();
    }

    const requiredRole =
      typeof req.query?.requiredRole === 'string'
        ? req.query.requiredRole.trim().toLowerCase()
        : '';

    const user = await authService.authenticateRequestToken(token, {
      requiredRole: requiredRole === 'staff' ? 'staff' : null,
    });
    req.user = user;
    req.accessToken = token;
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          'Authentication required. Please sign in with Google.',
          401,
          'AUTH_REQUIRED'
        )
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This action requires role: ${allowedRoles.join(' or ')}.`,
          403,
          'FORBIDDEN_ROLE'
        )
      );
    }

    return next();
  };
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole,
};
