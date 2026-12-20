"use client";

import { usePublicSite } from "./Data";

/** The logo chosen in Settings. Uses the public endpoint so the login screen can show it too. */
export default function Logo({ className = "h-14" }) {
  const { data } = usePublicSite((site) => site.settings.logo?.thumb);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={data || "/icon-192.png"} alt="Sunrise Seeds" className={`${className} w-auto object-contain`} />;
}
