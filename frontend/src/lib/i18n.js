import en from "@/messages/en.json";
import ar from "@/messages/ar.json";

export const LANGS = ["en", "ar"];
export const messages = { en, ar };
export const dirOf = (lang) => (lang === "ar" ? "rtl" : "ltr");
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
