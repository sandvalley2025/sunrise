// In-memory cache for public reads. Every dashboard write clears it (see revalidate.js);
// the time limit only covers changes made straight in the database.
const TTL = 5 * 60_000;
const store = new Map();

/** Caches the promise, so simultaneous requests share one database read. */
export function cached(key, load) {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const value = load().catch((error) => {
    store.delete(key);
    throw error;
  });
  store.set(key, { at: Date.now(), value });
  return value;
}

export const clearCache = () => store.clear();
