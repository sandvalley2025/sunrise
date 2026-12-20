"use client";

import { useState } from "react";
import { FiArrowDown, FiArrowUp, FiImage, FiPlus, FiTrash2 } from "react-icons/fi";
import { FEATURE_ICONS } from "@/components/site/icons";
import MediaPicker, { Thumb } from "./MediaPicker";
import { useUi } from "./Providers";
import { SEASONS } from "./seasons";
import { W } from "./words";

const empty = { en: "", ar: "" };

export const get = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);
export function set(obj, path, value) {
  const [key, ...rest] = path.split(".");
  return { ...obj, [key]: rest.length ? set(obj?.[key] || {}, rest.join("."), value) : value };
}

/** English and Arabic side by side. A side left empty while the other is filled is flagged. */
function Bilingual({ value = empty, onChange, long, label }) {
  const { t } = useUi();
  const Tag = long ? "textarea" : "input";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {[["en", "English"], ["ar", "العربية"]].map(([code, name]) => {
        const missing = !value?.[code] && Boolean(value?.[code === "en" ? "ar" : "en"]);
        return (
          <div key={code}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs text-ink/50">
              <span lang={code}>{name}</span>
              {missing && <span className="font-medium text-sun">{t(["Empty", "فارغ"])}</span>}
            </div>
            <Tag
              className={`input ${missing ? "border-dashed border-sun" : ""}`}
              rows={long ? 3 : undefined}
              dir={code === "ar" ? "rtl" : "ltr"}
              lang={code}
              aria-label={`${label} (${code.toUpperCase()})`}
              value={value?.[code] || ""}
              onChange={(e) => onChange({ ...value, [code]: e.target.value })}
            />
          </div>
        );
      })}
    </div>
  );
}

function ListTools({ items, index, onChange, label }) {
  const { t } = useUi();
  const move = (d) => {
    const next = [...items];
    [next[index], next[index + d]] = [next[index + d], next[index]];
    onChange(next);
  };
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" className="icon-btn" disabled={index === 0} onClick={() => move(-1)} aria-label={`${t(W.up)} ${label}`}><FiArrowUp /></button>
      <button type="button" className="icon-btn" disabled={index === items.length - 1} onClick={() => move(1)} aria-label={`${t(W.down)} ${label}`}><FiArrowDown /></button>
      <button type="button" className="icon-btn text-red-700" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label={`${t(W.remove)} ${label}`}><FiTrash2 /></button>
    </div>
  );
}

function ImageField({ value, onChange }) {
  const { t } = useUi();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Thumb id={value} />
      <button type="button" className="btn-ghost" onClick={() => setOpen(true)}><FiImage aria-hidden />{t(W.chooseImage)}</button>
      {value && <button type="button" className="btn-danger" onClick={() => onChange(null)}>{t(W.remove)}</button>}
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(id) => { onChange(id); setOpen(false); }} />}
    </div>
  );
}

function ImagesField({ value = [], onChange }) {
  const { t } = useUi();
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      {value.map((id, i) => (
        <div key={`${id}-${i}`} className="flex items-center gap-3">
          <Thumb id={id} />
          <ListTools items={value} index={i} onChange={onChange} label={`${i + 1}`} />
        </div>
      ))}
      <button type="button" className="btn-ghost" onClick={() => setOpen(true)}><FiPlus aria-hidden />{t(W.add)}</button>
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(id) => { onChange([...value, id]); setOpen(false); }} />}
    </div>
  );
}

function Control({ field, value, onChange, label }) {
  const { t } = useUi();
  switch (field.type) {
    case "text":
    case "textarea":
      return <Bilingual value={value} onChange={onChange} long={field.type === "textarea"} label={label} />;
    case "image":
      return <ImageField value={value} onChange={onChange} />;
    case "images":
      return <ImagesField value={value} onChange={onChange} />;
    case "bool":
      return (
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" className="size-5 accent-brand" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>{label}</span>
        </label>
      );
    case "select":
      return (
        <select className="input" aria-label={label} value={value || ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "icon":
      return (
        <div className="flex flex-wrap gap-2">
          {Object.entries(FEATURE_ICONS).map(([name, Icon]) => (
            <button key={name} type="button" aria-label={name} aria-pressed={value === name} onClick={() => onChange(name)} className={`icon-btn size-11 ${value === name ? "border-brand bg-brand" : ""}`}>
              <Icon size={22} aria-hidden />
            </button>
          ))}
        </div>
      );
    case "seasons":
      return (
        <div className="flex flex-wrap gap-2">
          {SEASONS.map(([en, ar, color, checked], k) => (
            <label key={en} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-3 ${checked}`}>
              <input
                type="checkbox"
                className="size-4 accent-brand-dark"
                checked={(value || []).includes(k)}
                onChange={(e) => onChange(e.target.checked ? [...(value || []), k].sort() : value.filter((x) => x !== k))}
              />
              <span aria-hidden className={`size-2.5 rounded-full ${color}`} />
              {t([en, ar])}
            </label>
          ))}
        </div>
      );
    case "textlist":
    case "group": {
      const items = value || [];
      const update = (i, v) => onChange(items.map((item, k) => (k === i ? v : item)));
      return (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-xl border border-line bg-mist p-2 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                {field.type === "textlist" ? (
                  <Bilingual value={item} onChange={(v) => update(i, v)} label={`${label} ${i + 1}`} />
                ) : (
                  <Fields fields={field.fields} value={item} onChange={(v) => update(i, v)} />
                )}
              </div>
              <ListTools items={items} index={i} onChange={onChange} label={`${label} ${i + 1}`} />
            </div>
          ))}
          <button type="button" className="btn-ghost" onClick={() => onChange([...items, field.type === "textlist" ? empty : {}])}><FiPlus aria-hidden />{t(W.add)}</button>
        </div>
      );
    }
    case "choice":
      return (
        <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-mist p-1">
          {field.options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={value === o.value}
              onClick={() => onChange(o.value)}
              className={`rounded-lg px-3 py-2 font-medium transition-colors ${value === o.value ? "bg-brand-dark text-white" : "text-ink/70 hover:bg-white"}`}
            >
              {t(o.label)}
            </button>
          ))}
        </div>
      );
    case "secret":
      return (
        <input
          className="input"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          aria-label={label}
          placeholder={field.saved ? "•••••••• " + t(["saved, type to replace", "محفوظ، اكتب للاستبدال"]) : ""}
          // The API sends `true` for a saved secret; it must never become the field's text.
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    default:
      return (
        <input
          className="input"
          type={field.type === "num" ? "number" : field.type === "url" ? "url" : "text"}
          dir="ltr"
          aria-label={label}
          value={value ?? ""}
          onChange={(e) => onChange(field.type === "num" ? Number(e.target.value) : e.target.value)}
        />
      );
  }
}

export default function Fields({ fields, value, onChange }) {
  const { t } = useUi();
  return (
    <div className="space-y-4">
      {fields.filter((field) => !field.when || field.when(value)).map((field) => {
        const label = t(field.label);
        return (
          <div key={field.name} className="space-y-1.5">
            {field.type !== "bool" && <div className="font-semibold">{label}</div>}
            <Control field={field} label={label} value={get(value, field.name) || field.fallback?.(value)} onChange={(v) => onChange(set(value, field.name, v))} />
            {field.help && <p className="text-xs text-ink/60">{t(field.help)}</p>}
          </div>
        );
      })}
    </div>
  );
}
