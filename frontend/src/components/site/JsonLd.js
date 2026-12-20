/** Structured data: who the company is, what the site is, and the variety catalog. */
export default function JsonLd({ data, lang, url }) {
  const { content: c, settings, crops } = data;
  const page = `${url}/${lang}`;
  const org = `${url}/#organization`;
  const graph = [
    {
      "@type": "Organization",
      "@id": org,
      name: settings.siteName,
      url,
      email: settings.email || undefined,
      logo: settings.logo ? `${url}${settings.logo.src}` : undefined,
      description: settings.seo.description || undefined,
      foundingDate: c.bento.since.year ? String(c.bento.since.year) : undefined,
      address: { "@type": "PostalAddress", addressRegion: "Michigan", addressCountry: "US" },
      knowsAbout: crops.map((crop) => crop.name),
      sameAs: Object.values(settings.social).filter(Boolean),
    },
    { "@type": "WebSite", "@id": `${url}/#website`, url, name: settings.siteName, publisher: { "@id": org }, inLanguage: ["en", "ar"] },
    {
      "@type": "WebPage",
      "@id": page,
      url: page,
      name: settings.seo.title || settings.siteName,
      description: settings.seo.description || undefined,
      inLanguage: lang,
      dateModified: data.updatedAt,
      isPartOf: { "@id": `${url}/#website` },
      about: { "@id": org },
      mainEntity: {
        "@type": "ItemList",
        name: c.nav.varieties,
        numberOfItems: crops.reduce((n, crop) => n + crop.items.length, 0),
        itemListElement: crops
          .flatMap((crop) => crop.items.map((item) => ({ name: `${item.name} (${crop.name})`, description: item.desc })))
          .map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
    },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
