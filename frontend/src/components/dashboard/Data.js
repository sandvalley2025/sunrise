"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// What a write makes outdated. The resource's own list comes first.
const AFFECTS = {
  content: ["/admin/content", "public-site"],
  settings: ["/admin/settings", "public-site"],
  crops: ["/admin/crops", "/admin/varieties", "/admin/overview"],
  varieties: ["/admin/varieties", "/admin/overview"],
  features: ["/admin/features", "/admin/overview"],
  regions: ["/admin/regions", "/admin/overview"],
  media: ["/admin/media", "/admin/overview", "public-site"],
  messages: ["messages", "/admin/overview"],
};

const Data = createContext(null);
export const useData = () => useContext(Data);

/**
 * The dashboard's one data cache: reads are reused until something changes them.
 * Writes call `changed(resource)`, here and in every other open tab.
 */
export function DataProvider({ children }) {
  const client = useQueryClient();
  const channel = useRef(null);

  const invalidate = useCallback(
    (keys) => Promise.all(keys.map((key) => client.invalidateQueries({ queryKey: [key] }))),
    [client],
  );

  useEffect(() => {
    const open = new BroadcastChannel("sr-dashboard-data");
    open.onmessage = ({ data }) => invalidate(AFFECTS[data] || []);
    channel.current = open;
    return () => open.close();
  }, [invalidate]);

  // `stored: true` when the saved response is already in the cache, so it is not fetched again.
  const changed = useCallback(
    (resource, { stored = false } = {}) => {
      channel.current?.postMessage(resource);
      return invalidate((AFFECTS[resource] || []).slice(stored ? 1 : 0));
    },
    [invalidate],
  );

  const value = useMemo(() => ({ changed }), [changed]);
  return <Data.Provider value={value}>{children}</Data.Provider>;
}

/** The public content (logo, hero photo), read once and shared by the screens that show it. */
export function usePublicSite(select) {
  return useQuery({
    queryKey: ["public-site"],
    queryFn: () => fetch("/api/public/site").then((r) => (r.ok ? r.json() : Promise.reject(new Error("offline")))),
    select,
  });
}
