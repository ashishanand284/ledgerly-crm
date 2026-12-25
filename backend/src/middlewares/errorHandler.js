/**
 * Error Handler Middleware
 * Centralized error handling for the application
 */
const { createLogger } = require('../config/logger');

const logger = createLogger('error-handler');

/**
 * API Response helper
 * Standardizes success/error responses
 */
const apiResponse = (res, success, message, data = null, statusCode = 200) => {
  const response = {
    success,
    message
  };
  
  if (data !== null) {
    response.data = data;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Success response
 */
const successResponse = (res, message, data, statusCode = 200) => {
  return apiResponse(res, true, message, data, statusCode);
};

/**
 * Error response
 */
const errorResponse = (res, message, statusCode = 400) => {
  return apiResponse(res, false, message, null, statusCode);
};

/**
 * Validation error response
 */
const validationError = (res, errors) => {
  return apiResponse(
    res,
    false,
    'Validation failed',
    { errors },
    400
  );
};

/**
 * Not found response
 */
const notFound = (res, resource = 'Resource') => {
  return apiResponse(res, false, `${resource} not found`, null, 404);
};

/**
 * Unauthorized response
 */
const unauthorized = (res, message = 'Unauthorized access') => {
  return apiResponse(res, false, message, null, 401);
};

/**
 * Forbidden response
 */
const forbidden = (res, message = 'Access forbidden') => {
  return apiResponse(res, false, message, null, 403);
};

/**
 * Server error response
 */
const serverError = (res, message = 'Internal server error') => {
  logger.error(message);
  return apiResponse(res, false, message, null, 500);
};

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Error:', err.message);
  logger.error('Stack:', err.stack);

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    return validationError(res, errors);
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'field';
    return errorResponse(res, `${field} already exists`, 409);
  }

  // Joi validation error
  if (err.isJoi) {
    const errors = err.details.map(d => ({
      field: d.path.join('.'),
      message: d.message
    }));
    return validationError(res, errors);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return unauthorized(res, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return unauthorized(res, 'Token expired');
  }

  // Default to server error
  return serverError(res, err.message || 'Something went wrong');
};

/**
 * Async handler wrapper
 * Catches async errors and passes to error handler
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Not found handler for undefined routes
 */
const notFoundHandler = (req, res) => {
  return errorResponse(res, `Route ${req.originalUrl} not found`, 404);
};

module.exports = {
  apiResponse,
  successResponse,
  errorResponse,
  validationError,
  notFound,
  unauthorized,
  forbidden,
  serverError,
  errorHandler,
  asyncHandler,
  notFoundHandler
};