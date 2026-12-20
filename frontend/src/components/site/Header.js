"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { LangLink } from "./Controls";
import Img from "./Img";

/** The reference's floating pill nav over the hero; scrolling drops in a blurred full-width bar behind it. */
export default function Header({ links, logo, siteName, lang, t }) {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const solid = scrolled || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [links]);

  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const items = (marker) =>
    links.map(([id, label]) => (
      <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} onClick={() => setOpen(false)}>
        {marker && active === id && <motion.span layoutId="nav-marker" className="ind" />}
        <span>{label}</span>
      </a>
    ));

  return (
    <header className={solid ? "site-head solid" : "site-head"}>
      <motion.div className="head-bg" aria-hidden initial={false} animate={{ y: solid ? "0%" : "-100%", opacity: solid ? 1 : 0 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} />
      <div className="wrap">
        <a className="brandmark" href="#top" aria-label={siteName}>
          <Img media={logo} className="" sizes="60px" alt={siteName} priority />
        </a>
        <motion.nav layoutRoot className="mainnav" aria-label={t.mainNav}>{items(true)}</motion.nav>
        <div className="tr">
          <LangLink lang={lang} label={t.switchLabel}>{t.switchTo}</LangLink>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label={t.menu} onClick={() => setOpen(!open)}>
            {open ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label={t.mainNav}
            // No height "auto" here: measuring it restores window.scrollY, which cancels the scroll to the section.
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="wrap">{items(false)}</div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
