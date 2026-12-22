"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { api } from "./api";
import { useUi } from "./Providers";
import { SEASONS } from "./seasons";
import { State, Title } from "./ui";
import { W } from "./words";

/** Which crops can be offered in which season, counted from the published varieties. */
function Calendar({ rows }) {
  const { t, lang } = useUi();
  const max = Math.max(1, ...rows.flatMap((r) => r.seasons));
  return (
    <section className="card overflow-x-auto max-sm:p-3 max-[340px]:px-1.5">
      <h2 className="text-lg font-semibold">{t(["Sowing calendar", "تقويم العروات"])}</h2>
      <p className="mb-4 text-ink/60">{t(["Published varieties per crop and season. Empty cells are gaps in the offer.", "عدد الأصناف المنشورة لكل محصول وعروة. الخانات الفارغة فجوات في المعروض."])}</p>
      <table className="w-full border-separate border-spacing-0.5 text-center text-[11px] sm:border-spacing-1 sm:text-sm">
        <thead>
          <tr className="text-ink/60">
            <th scope="col" className="text-start font-medium">{t(W.crops)}</th>
            {SEASONS.map(([en, ar, color]) => (
              <th key={en} scope="col" className="w-[18%] pb-1 font-medium max-[340px]:text-[9px]">
                <span aria-hidden className={`mx-auto mb-1 block h-1 w-6 rounded-full ${color}`} />
                {t([en, ar])}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={row.id}>
              <th scope="row" className="pe-1 text-start font-semibold sm:pe-2">
                {row.name[lang] || row.name.en} <span className="font-normal text-ink/45 max-[340px]:hidden">{row.total}</span>
              </th>
              {row.seasons.map((n, s) => (
                <td key={s} className="relative h-11 overflow-hidden rounded-lg bg-mist font-semibold">
                  {n > 0 && (
                    <motion.span
                      className={`absolute inset-0 ${SEASONS[s][2]}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.18 + (0.52 * n) / max }}
                      transition={{ delay: (r + s) * 0.04 }}
                    />
                  )}
                  <span className="relative">{n || "–"}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function Overview() {
  const { t } = useUi();
  const query = useQuery({ queryKey: ["/admin/overview"], queryFn: () => api("/admin/overview"), staleTime: 60_000 });
  return (
    <>
      <Title hint={["What is in the catalog and who has written to you.", "ما في الكتالوج ومن راسلك."]}>{t(W.overview)}</Title>
      <State query={query}>
        {({ counts, recent, calendar }) => (
          <div className="space-y-4">
            <div className="panel grid grid-cols-2 gap-px bg-line sm:grid-cols-5">
              {["varieties", "crops", "regions", "media", "messages"].map((key) => (
                <Link key={key} href={`/dashboard/${key === "regions" ? "markets" : key}`} className="bg-white px-4 py-3 transition-colors hover:bg-mist max-sm:last:col-span-2">
                  <strong className="block text-2xl font-semibold">{counts[key]}</strong>
                  <span className="text-ink/60">{t(W[key])}</span>
                </Link>
              ))}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <Calendar rows={calendar} />
              <section className="card">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{t(["Latest enquiries", "أحدث الاستفسارات"])}</h2>
                  <Link href="/dashboard/messages" className="icon-btn" aria-label={t(W.messages)}><FiArrowUpRight aria-hidden className="rtl:-scale-x-100" /></Link>
                </div>
                {!recent.length && <p className="text-ink/60">{t(["Enquiries from the contact form appear here.", "تظهر هنا الرسائل الواردة من نموذج التواصل."])}</p>}
                <ul className="divide-y divide-line">
                  {recent.map((m) => (
                    <li key={m._id}>
                      <Link href="/dashboard/messages" className="flex items-start gap-3 py-3">
                        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${m.read ? "bg-line" : "bg-sun"}`} />
                        <span className="min-w-0">
                          <span className={`block ${m.read ? "font-medium" : "font-bold"}`}>{m.name}</span>
                          <span className="block truncate text-ink/60" dir="auto">{m.message}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}
      </State>
    </>
  );
}
