import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env, PASSWORD_RULE } from '../config/env.js';
import { User } from '../models.js';
import { requireAuth } from '../middleware/auth.js';
import { InputError } from '../lib/schema.js';

const router = Router();
const MINUTE = 60 * 1000;
const cookie = (maxAge, path = '/') => ({ httpOnly: true, sameSite: 'lax', secure: env.cookieSecure, maxAge, path });

function issue(res, user) {
  const claims = { sub: String(user._id), v: user.tokenVersion };
  res.cookie('access', jwt.sign(claims, env.jwtSecret, { expiresIn: '15m' }), cookie(15 * MINUTE));
  res.cookie('refresh', jwt.sign(claims, env.refreshSecret, { expiresIn: '30d' }), cookie(30 * 24 * 60 * MINUTE, '/api/auth'));
}

function clear(res) {
  res.clearCookie('access', { path: '/' });
  res.clearCookie('refresh', { path: '/api/auth' });
}

const loginLimit = rateLimit({ windowMs: 15 * MINUTE, limit: 20, standardHeaders: true, legacyHeaders: false });
const credentials = z.object({ email: z.string().max(200), password: z.string().max(200) });

router.post('/login', loginLimit, async (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success) throw new InputError('Email and password are required');
  const user = await User.findOne({ email: parsed.data.email.trim().toLowerCase() });
  if (user?.lockedUntil > new Date()) throw new InputError('Too many attempts. Try again in 15 minutes.', 429);
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    if (user) {
      // Counted inside the database so that parallel guesses cannot overwrite each other.
      const { failedAttempts } = await User.findByIdAndUpdate(user._id, { $inc: { failedAttempts: 1 } }, { new: true });
      if (failedAttempts >= 5) {
        await User.updateOne({ _id: user._id }, { failedAttempts: 0, lockedUntil: new Date(Date.now() + 15 * MINUTE) });
      }
    }
    throw new InputError('Wrong email or password', 401);
  }
  user.failedAttempts = 0;
  user.lockedUntil = null;
  await user.save();
  issue(res, user);
  res.json({ email: user.email });
});

router.post('/refresh', async (req, res) => {
  let user;
  try {
    const payload = jwt.verify(req.cookies?.refresh || '', env.refreshSecret);
    user = await User.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.v) user = null;
  } catch {
    user = null;
  }
  if (!user) {
    clear(res);
    throw new InputError('Please sign in', 401);
  }
  issue(res, user);
  res.json({ email: user.email });
});

router.post('/logout', (req, res) => {
  clear(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => res.json({ email: req.user.email }));

router.post('/password', loginLimit, requireAuth, async (req, res) => {
  const { current = '', next: password = '' } = req.body || {};
  if (!PASSWORD_RULE.test(password)) throw new InputError('Use 8 or more characters with a letter and a number');
  const user = await User.findById(req.user._id);
  if (!(await bcrypt.compare(String(current), user.passwordHash))) throw new InputError('Current password is wrong');
  user.passwordHash = await bcrypt.hash(password, 12);
  user.tokenVersion += 1;
  await user.save();
  issue(res, user);
  res.json({ ok: true });
});

export default router;
