import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { requireAuth, sameOrigin } from './middleware/auth.js';
import auth from './routes/auth.js';
import admin from './routes/admin.js';
import resources from './routes/resources.js';
import publicRoutes from './routes/public.js';
import { clearCache } from './lib/cache.js';

// Express 4 does not catch rejected promises on its own.
function wrapAsync(router) {
  for (const layer of router.stack) {
    for (const item of layer.route?.stack || []) {
      if (item.wrapped) continue;
      const fn = item.handle;
      if (fn.length === 3 && fn.constructor.name !== 'AsyncFunction') continue;
      item.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
      item.wrapped = true;
    }
  }
}

/** The website's proxy reuses connections; closing idle ones after Node's default 5s causes random 500s. */
export function listen(app, port, onReady) {
  const server = app.listen(port, onReady);
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  return server;
}

export function createApp() {
  const app = express();
  app.set('trust proxy', env.trustProxy);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use('/uploads', express.static(env.uploadsDir, { immutable: true, maxAge: '1y', fallthrough: false }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  for (const router of [auth, admin, resources, publicRoutes]) wrapAsync(router);

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.post('/api/internal/clear-cache', (req, res) => {
    if (req.get('x-revalidate-secret') !== env.revalidateSecret) return res.status(404).json({ error: 'Not found' });
    clearCache();
    return res.json({ ok: true });
  });
  app.use('/api', sameOrigin);
  app.use('/api/auth', auth);
  app.use('/api', publicRoutes);
  app.use('/api/admin', requireAuth, admin, resources);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.name === 'MulterError' ? 400 : error.status || error.statusCode || 500;
    if (status >= 500) console.error(error);
    // `expose: false` marks messages that carry server details, such as a missing upload's full path.
    const safe = error.expose === false ? 'Not found' : error.message;
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'Images must be 8 MB or smaller' : safe;
    return res.status(status).json({ error: status >= 500 ? 'Something went wrong' : message });
  });
  return app;
}
