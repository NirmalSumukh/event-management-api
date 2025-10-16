const { formatError } = require('../utils/responseFormatter');

// Custom error class for application errors
class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Global error handling middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log error for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', {
      message: error.message,
      stack: err.stack,
      statusCode: error.statusCode,
    });
  }

  // PostgreSQL unique constraint violation
  if (err.code === '23505') {
    const field = err.detail?.match(/\(([^)]+)\)/)?.[1] || 'field';
    error.message = `Duplicate ${field}: This ${field} already exists`;
    error.statusCode = 409;
  }

  // PostgreSQL foreign key constraint violation
  if (err.code === '23503') {
    error.message = 'Referenced resource does not exist';
    error.statusCode = 404;
  }

  // PostgreSQL check constraint violation
  if (err.code === '23514') {
    error.message = 'Validation failed: Data does not meet requirements';
    error.statusCode = 400;
  }

  // PostgreSQL invalid input syntax
  if (err.code === '22P02') {
    error.message = 'Invalid input format';
    error.statusCode = 400;
  }

  // Express-validator errors
  if (err.errors && Array.isArray(err.errors)) {
    const validationErrors = err.errors.map(e => ({
      field: e.param || e.path,
      message: e.msg,
    }));
    return res.status(400).json(
      formatError('Validation failed', 400, validationErrors)
    );
  }

  // Send error response
  res.status(error.statusCode).json(
    formatError(
      error.message || 'Internal server error',
      error.statusCode,
      error.errors
    )
  );
};

// 404 Not Found handler
const notFound = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.originalUrl}`, 404);
  next(error);
};

// Async handler wrapper to catch errors in async routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  errorHandler,
  notFound,
  asyncHandler,
};
