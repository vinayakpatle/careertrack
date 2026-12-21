import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFound = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let error = err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    error = new AppError(`Invalid resource ID: ${err.value}`, 400);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message =
      field === 'email'
        ? 'An account with this email address already exists.'
        : `Duplicate value for ${field}. Please use a different value.`;
    error = new AppError(message, 409);
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = new AppError(errors[0]?.message || 'Validation error', 400, errors);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Authentication token has expired.', 401);
  }

  const statusCode = error.statusCode || 500;
  const response = {
    success: false,
    message: error.isOperational
      ? error.message
      : env.isProduction
        ? 'Internal server error. Please try again later.'
        : error.message || 'Internal server error',
  };

  if (error.errors) {
    response.errors = error.errors;
  }

  if (!env.isProduction && !env.isTest && statusCode === 500) {
    console.error('Unhandled Error:', err);
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
