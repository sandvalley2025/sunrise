import { Alexandria } from "next/font/google";
import { dirOf, LANGS } from "@/lib/i18n";
import "./site.css";

const font = Alexandria({ subsets: ["latin", "arabic"], variable: "--f-alex" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function SiteLayout({ children, params }) {
  const { lang } = await params;
  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={font.variable}
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}
