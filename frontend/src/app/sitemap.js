import { connection } from "next/server";
import { LANGS, SITE_URL } from "@/lib/i18n";
import { getSite } from "@/lib/site";

export default async function sitemap() {
  await connection(); // never fail a build because the API is down
  const languages = Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}`]));
  languages["x-default"] = `${SITE_URL}/en`;
  return Promise.all(
    LANGS.map(async (lang) => {
      const data = await getSite(lang);
      return {
        url: `${SITE_URL}/${lang}`,
        lastModified: data?.updatedAt,
        changeFrequency: "weekly",
        priority: lang === "en" ? 1 : 0.9,
        alternates: { languages },
        images: data?.content.hero.image ? [`${SITE_URL}${data.content.hero.image.src}`] : undefined,
      };
    }),
  );
}
