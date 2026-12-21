import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME } from '../utils/generateToken.js';
import { env } from '../config/env.js';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const protect = asyncHandler(async (req, _res, next) => {
  let token;
  let tokenSource;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
    tokenSource = 'header';
  } else if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
    tokenSource = 'cookie';
  }

  if (!token) {
    return next(new AppError('Authentication required. Please log in to continue.', 401));
  }

  // CSRF defense-in-depth for cookie-authenticated state-changing requests
  if (tokenSource === 'cookie' && UNSAFE_METHODS.has(req.method)) {
    const origin = req.headers.origin;
    const requestedWith = req.headers['x-requested-with'];
    const isAllowedOrigin = origin && env.clientOrigins.includes(origin.replace(/\/+$/, ''));

    if (!isAllowedOrigin && !requestedWith && env.isProduction) {
      return next(new AppError('Cross-site request blocked for security.', 403));
    }
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    return next(new AppError('Invalid authentication token. Please log in again.', 401));
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    return next(new AppError('The account associated with this token no longer exists.', 401));
  }

  req.user = user;
  next();
});
