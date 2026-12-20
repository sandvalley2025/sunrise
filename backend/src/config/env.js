import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const e = process.env;
const isProd = e.NODE_ENV === 'production';

function required(name, devDefault) {
  if (e[name]) return e[name];
  if (!isProd && devDefault !== undefined) return devDefault;
  throw new Error(`Missing environment variable ${name} (see backend/.env.example)`);
}

export const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

export const env = {
  isProd,
  root,
  port: Number(e.PORT) || 5000,
  mongoUri: e.MONGO_URI || '',
  jwtSecret: required('JWT_SECRET', 'dev-access-secret'),
  refreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
  dataKey: required('DATA_KEY', 'dev-data-key'),
  clientUrl: required('CLIENT_URL', 'http://localhost:3000').replace(/\/$/, ''),
  webInternalUrl: (e.WEB_INTERNAL_URL || e.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, ''),
  revalidateSecret: required('REVALIDATE_SECRET', 'dev-revalidate-secret'),
  cookieSecure: e.COOKIE_SECURE ? e.COOKIE_SECURE === 'true' : isProd,
  trustProxy: e.TRUST_PROXY === undefined ? 1 : Number(e.TRUST_PROXY),
  adminEmail: (e.ADMIN_EMAIL || '').toLowerCase(),
  adminPassword: e.ADMIN_PASSWORD || '',
  uploadsDir: path.resolve(root, e.UPLOADS_DIR || 'uploads'),
  referenceDir: path.resolve(root, e.REFERENCE_DIR || '../sunrise-ui-ref'),
};
