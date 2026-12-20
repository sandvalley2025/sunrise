import { Alexandria } from "next/font/google";
import Providers from "@/components/dashboard/Providers";
import "./dashboard.css";

const font = Alexandria({ subsets: ["latin", "arabic"], variable: "--f-alex" });

export const metadata = { title: "Sunrise Seeds | Dashboard", robots: { index: false, follow: false } };

export default function DashboardRoot({ children }) {
  return (
    <html lang="en" dir="ltr" className={font.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
