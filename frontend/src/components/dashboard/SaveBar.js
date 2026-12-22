"use client";

import { FiSave } from "react-icons/fi";
import { useUi } from "./Providers";
import { W } from "./words";

/** Stays in view at the bottom of the form. `form` is what useSingleton() returns. */
export default function SaveBar({ form, className = "" }) {
  const { t } = useUi();
  return (
    <div className={`sticky bottom-0 z-[5] flex flex-wrap items-center justify-between gap-2 border-line bg-white/90 px-5 py-3 backdrop-blur ${className}`}>
      <span className={form.dirty ? "font-medium text-sun" : "text-ink/45"}>
        {form.dirty ? t(W.unsaved) : t(["No changes", "لا توجد تغييرات"])}
      </span>
      <div className="flex gap-2">
        {form.dirty && <button type="button" className="btn-ghost" onClick={form.discard}>{t(["Discard", "تجاهل"])}</button>}
        <button className="btn-primary" disabled={!form.dirty || form.saving}><FiSave aria-hidden />{form.saving ? t(W.saving) : t(W.save)}</button>
      </div>
    </div>
  );
}
