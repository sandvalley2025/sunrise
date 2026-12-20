import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models.js';
import { InputError } from '../lib/schema.js';

export async function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies?.access || '', env.jwtSecret);
    const user = await User.findById(payload.sub).lean();
    if (!user || user.tokenVersion !== payload.v) throw new Error('stale');
    req.user = user;
    next();
  } catch {
    next(new InputError('Please sign in', 401));
  }
}

/** Cookies are SameSite=Lax; this additionally rejects writes coming from another origin. */
export function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !origin || origin === env.clientUrl) return next();
  return next(new InputError('Origin not allowed', 403));
}
