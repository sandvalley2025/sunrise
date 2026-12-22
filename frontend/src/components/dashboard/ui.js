"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { useUi } from "./Providers";
import { W } from "./words";

export function Title({ children, hint, actions, level = 1 }) {
  const { t } = useUi();
  const Heading = `h${level}`;
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <Heading className={level === 1 ? "text-2xl font-semibold tracking-tight md:text-[28px]" : "text-lg font-semibold"}>{children}</Heading>
        {hint && <p className="mt-1 text-ink/60">{t(hint)}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function State({ query, children }) {
  const { t } = useUi();
  if (query.isPending) {
    return (
      <div className="space-y-3" role="status" aria-label={t(W.loading)}>
        {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white motion-reduce:animate-none" />)}
      </div>
    );
  }
  if (query.isError && !query.data) return <p role="alert" className="text-red-700">{query.error.message}</p>;
  return children(query.data);
}

/** Native <dialog>: focus trapping and Escape come for free. */
export function Modal({ title, onClose, children }) {
  const { t } = useUi();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        // A file input also fires `cancel` (chooser dismissed), and it bubbles up to here.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        e.stopPropagation(); // Escape in a nested picker must not close the form behind it
        onClose();
      }}
      className="m-auto max-h-[92vh] w-[min(860px,96vw)] rounded-2xl bg-mist p-0 text-ink backdrop:bg-ink/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" className="btn-ghost" onClick={onClose}><FiX aria-hidden />{t(W.close)}</button>
      </div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="p-5">{children}</motion.div>
    </dialog>
  );
}
