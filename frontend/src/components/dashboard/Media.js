"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "./api";
import { useData } from "./Data";
import { UploadButton, useMedia, useUpload } from "./MediaPicker";
import { useUi } from "./Providers";
import { Modal, State, Title } from "./ui";
import { W } from "./words";

function Editor({ item, onClose }) {
  const { t, notify } = useUi();
  const { changed } = useData();
  const [alt, setAlt] = useState({ en: item.alt?.en || "", ar: item.alt?.ar || "" });
  const file = useRef(null);
  const run = useMutation({
    mutationFn: ({ url, method, body }) => api(url, { method, body }),
    onSuccess: async () => {
      await changed("media");
      notify(t(W.saved));
      onClose();
    },
    onError: (e) => notify(e.message, true),
  });
  const url = `/admin/media/${item.id}`;
  const replace = (picked) => {
    const body = new FormData();
    body.append("file", picked);
    run.mutate({ url: `${url}/file`, method: "PUT", body });
  };
  return (
    <Modal title={item.originalName} onClose={onClose}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.src} alt={item.alt?.en || ""} className="mb-4 max-h-72 w-full rounded-2xl bg-white object-contain" />
      <div className="card space-y-3">
        {["en", "ar"].map((code) => (
          <label key={code} className="block space-y-1">
            <span className="font-semibold">{t(["Alt text", "النص البديل"])} ({code.toUpperCase()})</span>
            <input className="input" dir={code === "ar" ? "rtl" : "ltr"} value={alt[code]} onChange={(e) => setAlt({ ...alt, [code]: e.target.value })} />
          </label>
        ))}
        <div className="flex flex-wrap gap-2 pt-2">
          <button type="button" className="btn-primary" disabled={run.isPending} onClick={() => run.mutate({ url, method: "PUT", body: { alt } })}>{t(W.save)}</button>
          <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => e.target.files[0] && replace(e.target.files[0])} />
          <button type="button" className="btn-ghost" disabled={run.isPending} onClick={() => file.current.click()}>{t(["Replace file", "استبدال الملف"])}</button>
          <button type="button" className="btn-danger ms-auto" disabled={run.isPending} onClick={() => window.confirm(t(W.confirmDelete)) && run.mutate({ url, method: "DELETE" })}>{t(W.delete)}</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Media() {
  const { t } = useUi();
  const query = useMedia();
  const upload = useUpload();
  const [open, setOpen] = useState(null);
  const [search, setSearch] = useState("");
  const [over, setOver] = useState(false);

  const drop = (e) => {
    e.preventDefault();
    setOver(false);
    if (!open && e.dataTransfer.files.length) upload.mutate([...e.dataTransfer.files]);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(!open); }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={drop}
    >
      <Title hint={["Photos used on the website. Drop files onto this screen to upload them.", "صور الموقع. أفلت الملفات على هذه الشاشة لرفعها."]} actions={<UploadButton />}>{t(W.media)}</Title>
      {over && <div className="empty mb-4 border-brand bg-brand/10">{t(["Release to upload", "أفلت للرفع"])}</div>}
      <input className="input mb-4 max-w-xs" type="search" aria-label={t(W.search)} placeholder={t(W.search)} value={search} onChange={(e) => setSearch(e.target.value)} />
      <State query={query}>
        {(items) => {
          const term = search.trim().toLowerCase();
          const visible = items.filter((m) => !term || [m.originalName, m.alt?.en, m.alt?.ar].join("\n").toLowerCase().includes(term));
          if (!visible.length) return <p className="empty">{t(W.empty)}</p>;
          return (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {visible.map((m) => (
                <button key={m.id} type="button" onClick={() => setOpen(m)} className="group panel text-start transition-colors hover:border-brand">
                  <span className="relative block aspect-4/3 overflow-hidden bg-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.thumb} alt={m.alt?.en || m.originalName} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    {!(m.alt?.en && m.alt?.ar) && (
                      <span className="absolute start-2 top-2 rounded-md bg-white px-2 py-0.5 text-xs font-medium text-sun shadow">{t(["Alt text missing", "النص البديل ناقص"])}</span>
                    )}
                  </span>
                  <span className="block truncate px-3 pt-2 font-medium">{m.originalName}</span>
                  <span className="block px-3 pb-2 text-xs text-ink/50" dir="ltr">{m.width}×{m.height} · {Math.round(m.bytes / 1024)} KB</span>
                </button>
              ))}
            </div>
          );
        }}
      </State>
      {open && <Editor item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
