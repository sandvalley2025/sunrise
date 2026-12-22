"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FiAlignLeft, FiBarChart2, FiExternalLink, FiGlobe, FiGrid, FiHome, FiImage, FiInfo, FiLayers, FiLogOut, FiMail, FiMap, FiMenu, FiMonitor, FiPhone, FiSettings, FiStar, FiTag, FiUser, FiX } from "react-icons/fi";
import { api } from "./api";
import { useDrafts } from "./Drafts";
import Logo from "./Logo";
import { useUi } from "./Providers";
import { SECTIONS } from "./schemas";
import { W } from "./words";

const ICONS = {
  "": FiHome, messages: FiMail,
  hero: FiMonitor, about: FiInfo, numbers: FiBarChart2, why: FiStar, catalog: FiGrid, markets: FiMap, contact: FiPhone, footer: FiAlignLeft,
  crops: FiLayers, varieties: FiTag, media: FiImage, settings: FiSettings, account: FiUser,
};
const PREFETCH = {
  "": ["overview"], settings: ["settings"], crops: ["crops"], varieties: ["varieties", "crops"], media: ["media"],
  ...Object.fromEntries(Object.entries(SECTIONS).map(([tab, section]) => [tab, ["content", ...(section.resource ? [section.resource] : [])]])),
};
// Grouped by the job being done; the sections are in the order the site shows them.
const GROUPS = [
  { tabs: ["", "messages"] },
  { label: ["Page sections", "أقسام الصفحة"], tabs: Object.keys(SECTIONS) },
  { label: ["Catalog", "الكتالوج"], tabs: ["crops", "varieties"] },
  { label: ["System", "النظام"], tabs: ["media", "settings", "account"] },
];

export default function Shell({ children }) {
  const { t, toggleLang } = useUi();
  const pathname = usePathname();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const { drafts } = useDrafts();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api("/auth/me") });
  const overview = useQuery({ queryKey: ["/admin/overview"], queryFn: () => api("/admin/overview"), enabled: me.isSuccess, refetchInterval: 60_000 });

  // The page is always rendered (Next needs it to validate instant navigation). It holds no data of its
  // own: signed out, its requests get 401 and api() sends the browser to the sign-in screen.
  const prefetch = (tab) => {
    for (const name of PREFETCH[tab] || []) {
      const url = `/admin/${name}`;
      client.prefetchQuery({ queryKey: [url], queryFn: () => api(url) });
    }
  };
  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load drops cached admin data
    window.location.assign("/dashboard/login");
  };
  const unread = overview.data?.counts.unread;
  const unsaved = (tab) =>
    tab === "settings"
      ? Object.keys(drafts.settings || {}).length > 0
      : Boolean(SECTIONS[tab]?.parts.some((p) => p.fields.some((field) => drafts.content && field.name in drafts.content)));
  const tool = "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start font-medium text-ink/70 hover:bg-mist hover:text-ink";

  return (
    <div className="min-h-screen md:flex">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2 md:hidden">
        <Logo className="h-12" />
        <button type="button" className="icon-btn size-11" aria-label={t(W.menu)} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
        </button>
      </header>
      <aside className={`${open ? "flex" : "hidden"} flex-col gap-4 border-line bg-white p-3 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto md:border-e`}>
        <div className="hidden px-3 pt-2 md:block"><Logo className="h-16" /></div>
        <nav className="flex flex-col gap-4">
          {GROUPS.map((group, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              {group.label && <p className="px-3 pb-1 text-xs font-medium text-ink/45">{t(group.label)}</p>}
              {group.tabs.map((tab) => {
                const href = tab ? `/dashboard/${tab}` : "/dashboard";
                const Icon = ICONS[tab];
                const active = pathname === href;
                return (
                  <Link
                    key={tab}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => prefetch(tab)}
                    onFocus={() => prefetch(tab)}
                    className={`relative flex items-center gap-3 rounded-xl px-3 py-1.5 font-medium max-md:py-2.5 ${active ? "text-brand-dark" : "text-ink/70 hover:bg-mist hover:text-ink"}`}
                  >
                    {active && (
                      <motion.span layoutId="side-marker" className="absolute inset-0 rounded-xl bg-brand/15">
                        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-sun" />
                      </motion.span>
                    )}
                    <Icon aria-hidden className="relative size-[18px]" />
                    <span className="relative">{t(W[tab || "overview"])}</span>
                    {unsaved(tab) && (
                      <span role="img" aria-label={t(W.unsaved)} title={t(W.unsaved)} className="relative ms-auto size-2 shrink-0 rounded-full bg-sun" />
                    )}
                    {tab === "messages" && unread > 0 && <span className="relative ms-auto rounded-full bg-sun px-2 text-xs font-bold text-white">{unread}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3">
          <a className={tool} href="/en" target="_blank" rel="noreferrer"><FiExternalLink aria-hidden />{t(W.viewSite)}</a>
          <button type="button" className={tool} onClick={toggleLang}><FiGlobe aria-hidden />{t(W.language)}</button>
          <button type="button" className={tool} onClick={logout}><FiLogOut aria-hidden />{t(W.logout)}</button>
        </div>
      </aside>
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="min-w-0 flex-1 p-4 max-[374px]:p-3 md:p-8"
      >
        <div className="mx-auto max-w-6xl">
          {me.isError && me.error.status !== 401 && <p role="alert" className="mb-4 text-red-700">{me.error.message}</p>}
          {children}
        </div>
      </motion.main>
    </div>
  );
}
