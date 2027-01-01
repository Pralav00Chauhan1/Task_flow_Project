import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect routes by verifying the Bearer JWT and attaching the authenticated user.
 */
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized, authentication token is missing'));
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500);
    return next(new Error('Server authentication configuration error'));
  }

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      return next(new Error('Not authorized, user no longer exists'));
    }

    req.user = user;
    next();
  } catch {
    res.status(401);
    return next(new Error('Not authorized, invalid or expired token'));
  }
};
