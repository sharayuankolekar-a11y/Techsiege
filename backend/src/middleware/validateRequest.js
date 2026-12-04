const { AppError } = require('../utils/appError');

function formatZodIssues(issues = []) {
  return issues.map((issue) => ({
    field: issue.path && issue.path.length > 0 ? issue.path.join('.') : 'request',
    message: issue.message,
  }));
}

function validateRequest(schemas = {}) {
  return (req, _res, next) => {
    const validated = {};

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        return next(
          new AppError(
            'Invalid route parameters.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues)
          )
        );
      }
      validated.params = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        return next(
          new AppError(
            'Invalid query parameters.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues)
          )
        );
      }
      validated.query = result.data;
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) {
        return next(
          new AppError(
            'Invalid request body.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues)
          )
        );
      }
      validated.body = result.data;
    }

    req.validated = validated;
    return next();
  };
}

module.exports = { validateRequest };
