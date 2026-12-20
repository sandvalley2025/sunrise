import { SITE_URL } from "@/lib/i18n";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/public/og"], disallow: ["/dashboard", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
