import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LANGS, SITE_URL } from "@/lib/i18n";
import { getSite } from "@/lib/site";
import Site from "@/components/site/Site";
import Skeleton from "@/components/site/Skeleton";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) notFound();
  const data = await getSite(lang);
  if (!data) return { title: "Sunrise Seeds", robots: { index: false } };
  const { seo, siteName, logo } = data.settings;
  const title = seo.title || siteName;
  const url = `/${lang}`;
  // JPEG rendered by the API; the version query busts network caches when content changes.
  const image = { url: `/api/public/og?v=${Date.parse(data.updatedAt)}`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: seo.description,
    applicationName: siteName,
    alternates: { canonical: url, languages: { en: "/en", ar: "/ar", "x-default": "/en" } },
    openGraph: {
      type: "website",
      url,
      title,
      siteName,
      description: seo.description,
      locale: lang === "ar" ? "ar_AR" : "en_US",
      alternateLocale: lang === "ar" ? "en_US" : "ar_AR",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description: seo.description, images: [image.url] },
    robots: seo.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    icons: { icon: logo?.thumb || "/favicon.ico", apple: "/apple-touch-icon.png" },
  };
}

export const viewport = { themeColor: "#ffffff" };

export default async function Page({ params }) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) notFound();
  return (
    <Suspense fallback={<Skeleton />}>
      <Site lang={lang} />
    </Suspense>
  );
}
