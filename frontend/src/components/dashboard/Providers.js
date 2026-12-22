"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig, motion } from "framer-motion";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { DataProvider } from "./Data";
import { DraftsProvider } from "./Drafts";

const Ui = createContext(null);
export const useUi = () => useContext(Ui);

const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const readLang = () => (localStorage.getItem("sr-dash-lang") === "ar" ? "ar" : "en");

export default function Providers({ children }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60_000, gcTime: 30 * 60_000, retry: 1 } } }),
  );
  const lang = useSyncExternalStore(subscribe, readLang, () => "en");
  const [toast, setToast] = useState(null);
  const toastBox = useRef(null);

  // A popover joins the top layer, so messages stay above an open <dialog>.
  useEffect(() => {
    const box = toastBox.current;
    if (box.matches(":popover-open")) box.hidePopover();
    if (toast) box.showPopover();
  }, [toast]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.bad ? 6000 : 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const t = useCallback((pair) => (Array.isArray(pair) ? pair[lang === "ar" ? 1 : 0] : pair), [lang]);
  const toggleLang = () => {
    localStorage.setItem("sr-dash-lang", lang === "en" ? "ar" : "en");
    listeners.forEach((fn) => fn());
  };
  const notify = useCallback((message, bad = false) => setToast({ message, bad }), []);

  return (
    <QueryClientProvider client={client}>
      <Ui.Provider value={{ lang, t, toggleLang, notify }}>
        <DataProvider>
          <DraftsProvider>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
          </DraftsProvider>
        </DataProvider>
        <div ref={toastBox} popover="manual" role="status" aria-live="polite" className="fixed inset-x-0 bottom-5 top-auto m-auto w-fit max-w-[92vw] overflow-visible border-0 bg-transparent p-0">
          {toast && (
            <motion.div
              key={toast.message}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-2 rounded-full px-5 py-3 font-medium text-white shadow-lg ${toast.bad ? "bg-red-700" : "bg-brand-dark"}`}
            >
              {toast.bad ? <FiAlertCircle aria-hidden /> : <FiCheckCircle aria-hidden />}
              {toast.message}
            </motion.div>
          )}
        </div>
      </Ui.Provider>
    </QueryClientProvider>
  );
}
