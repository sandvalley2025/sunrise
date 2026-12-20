import { cacheLife, cacheTag } from "next/cache";

const API = (process.env.API_INTERNAL_URL || "http://localhost:5000").replace(/\/$/, "");

/** All public content for one language. The dashboard's writes expire the "site" tag. */
export async function getSite(lang) {
  "use cache";
  cacheTag("site");
  try {
    const res = await fetch(`${API}/api/public/site?lang=${lang}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // An unseeded database answers 200 with blank text; that must not stick either.
    if (data.content.hero.title) cacheLife("hours");
    else cacheLife({ stale: 30, revalidate: 5, expire: 60 });
    return data;
  } catch (error) {
    console.warn(`Could not load site content: ${error.message}`);
    cacheLife({ stale: 30, revalidate: 5, expire: 60 }); // never keep a failure around
    return null;
  }
}
