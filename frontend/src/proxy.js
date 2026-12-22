import { NextResponse } from "next/server";

// Files the app itself serves; every other path with a dot is a 404, not a language.
const FILES = ["/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/manifest.webmanifest", "/sitemap.xml", "/robots.txt"];
const TABS = ["", "login", "hero", "about", "numbers", "why", "catalog", "markets", "contact", "footer", "crops", "varieties", "media", "messages", "settings", "account"];

export function proxy(request) {
  const { pathname } = request.nextUrl;
  if (FILES.includes(pathname)) return NextResponse.next();
  if (pathname === "/") {
    const lang = request.cookies.get("sr-lang")?.value === "ar" ? "ar" : "en";
    return NextResponse.redirect(new URL(`/${lang}`, request.url));
  }
  const [, first, second = "", ...rest] = pathname.split("/");
  if (first === "en" || first === "ar") return NextResponse.next();
  if (first === "dashboard" && TABS.includes(second) && !rest.filter(Boolean).length) return NextResponse.next();
  // No route matches this path, so the global 404 is served with a real 404 status.
  return NextResponse.rewrite(new URL("/en/_missing/_page", request.url));
}

export const config = { matcher: ["/((?!api/|uploads/|internal/|_next/).*)"] };
