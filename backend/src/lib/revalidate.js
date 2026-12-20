import { env } from '../config/env.js';
import { clearCache } from './cache.js';

const post = (url) => fetch(url, {
  method: 'POST',
  headers: { 'x-revalidate-secret': env.revalidateSecret },
  signal: AbortSignal.timeout(5000),
});

/** Drops cached content in the API and the website. Never fails the request that caused it. */
export async function revalidateSite() {
  clearCache();
  if (process.env.NODE_ENV === 'test') return;
  // The seed runs in its own process, so the running API has to be told as well.
  await post(`http://localhost:${env.port}/api/internal/clear-cache`).catch(() => {});
  try {
    const res = await post(`${env.webInternalUrl}/internal/revalidate`);
    if (!res.ok) console.warn(`Revalidate failed: HTTP ${res.status}`);
  } catch (error) {
    console.warn(`Revalidate failed: ${error.message}`);
  }
}
