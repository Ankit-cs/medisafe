import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { httpError } from '../utils/validation.js';
export function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const match = /^Bearer (\S+)$/.exec(header);
  if (!match) return next(httpError(401, 'Sign in to continue.'));
  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!mongoose.isObjectIdOrHexString(payload.sub)) throw new Error('Invalid subject');
    req.userId = payload.sub;
    next();
  } catch {
    next(httpError(401, 'Session expired or invalid. Please sign in again.'));
  }
}
