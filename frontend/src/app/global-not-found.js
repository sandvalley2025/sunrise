import { Alexandria } from "next/font/google";
import { FiArrowUpRight } from "react-icons/fi";
import "./[lang]/site.css";

const font = Alexandria({ subsets: ["latin", "arabic"], variable: "--f-alex" });

export const metadata = { title: "404 | Sunrise Seeds" };

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={font.variable}>
      <body>
        <main className="oops">
          <h1>404</h1>
          <p>
            Page not found · <span lang="ar" dir="rtl">الصفحة غير موجودة</span>
          </p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- crosses root layouts */}
          <a className="btn" href="/">
            Sunrise Seeds<span className="ar" aria-hidden="true"><FiArrowUpRight /></span>
          </a>
        </main>
      </body>
    </html>
  );
}
