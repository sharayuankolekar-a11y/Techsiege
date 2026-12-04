const { UNAUTHORIZED_STAFF_MESSAGE } = require('../services/authService');
const { AppError } = require('../utils/appError');

async function getCurrentSessionUser(req, res) {
  const requiredRole =
    typeof req.query?.requiredRole === 'string'
      ? req.query.requiredRole.trim().toLowerCase()
      : '';

  if (requiredRole === 'staff' && req.user?.role !== 'staff') {
    throw new AppError(
      UNAUTHORIZED_STAFF_MESSAGE,
      403,
      'STAFF_ACCESS_DENIED'
    );
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
}

module.exports = {
  getCurrentSessionUser,
};
