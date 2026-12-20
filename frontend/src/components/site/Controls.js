"use client";

import { useState } from "react";
import Link from "next/link";
import { FiCheck, FiCopy, FiGlobe } from "react-icons/fi";

export function LangLink({ lang, label, children }) {
  const other = lang === "en" ? "ar" : "en";
  return (
    <Link
      className="lang"
      href={`/${other}`}
      lang={other}
      scroll={false}
      aria-label={label}
      onClick={() => {
        document.cookie = `sr-lang=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      <FiGlobe aria-hidden />
      {children}
    </Link>
  );
}

export function CopyButton({ text, label, done }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="cpy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard unavailable (plain http); the address stays selectable.
        }
      }}
    >
      {copied ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      {copied ? done : label}
    </button>
  );
}
