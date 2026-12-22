"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FiArrowDown, FiArrowUp, FiEdit2, FiPlus, FiSave, FiTrash2 } from "react-icons/fi";
import { api } from "./api";
import { useData } from "./Data";
import Fields from "./Fields";
import { Thumb } from "./MediaPicker";
import { useUi } from "./Providers";
import { RESOURCES } from "./schemas";
import { SEASONS } from "./seasons";
import { Modal, State, Title } from "./ui";
import { W } from "./words";

const HINTS = {
  features: ["Shown in this order. Each card saves on its own.", "تظهر بهذا الترتيب. كل بطاقة تُحفظ وحدها."],
  crops: ["Crop tabs on the website and their fallback photos.", "تبويبات المحاصيل في الموقع وصورها الاحتياطية."],
  varieties: ["The catalog. Coloured blocks show the growing seasons.", "الكتالوج. المربعات الملونة تبين العروات."],
  regions: ["A card per region with its countries. Each card saves on its own.", "بطاقة لكل منطقة مع دولها. كل بطاقة تُحفظ وحدها."],
};

/** Four blocks, one per season; a filled block means the variety is sown then. */
function SeasonStrip({ seasons = [] }) {
  const { t } = useUi();
  const names = SEASONS.filter((_, k) => seasons.includes(k)).map(([en, ar]) => t([en, ar])).join(" / ");
  return (
    <span role="img" aria-label={names || "—"} title={names} className="flex gap-1">
      {SEASONS.map(([en, , color], k) => <span key={en} className={`h-6 w-3 rounded-sm ${seasons.includes(k) ? color : "bg-line/70"}`} />)}
    </span>
  );
}

const useList = (name, enabled = true) =>
  useQuery({ queryKey: [`/admin/${name}`], queryFn: () => api(`/admin/${name}`), enabled });

/** `embedded`: shown inside a website section, under that section's fields. */
export default function Resource({ name, embedded = false }) {
  const { t, lang, notify } = useUi();
  const client = useQueryClient();
  const { changed } = useData();
  const config = RESOURCES[name];
  const key = [`/admin/${name}`];
  const query = useList(name);
  const crops = useList("crops", name === "varieties");
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");

  const label = (doc) => doc[config.title]?.[lang] || doc[config.title]?.en || doc[config.title]?.ar || "—";
  const cropOptions = (crops.data || []).map((c) => ({ value: c._id, label: c.name[lang] || c.name.en }));
  const fields = config.fields.map((field) => (field.name === "crop" ? { ...field, options: cropOptions } : field));

  const settled = () => changed(name);
  const fail = (e) => notify(e.message, true);
  const save = useMutation({
    mutationFn: (doc) =>
      api(doc._id ? `/admin/${name}/${doc._id}` : `/admin/${name}`, { method: doc._id ? "PUT" : "POST", body: doc }),
    onSuccess: () => {
      setEditing(null);
      notify(t(W.saved));
    },
    onError: fail,
    onSettled: settled,
  });
  const remove = useMutation({
    mutationFn: (id) => api(`/admin/${name}/${id}`, { method: "DELETE" }),
    onError: fail,
    onSettled: settled,
  });
  const reorder = useMutation({
    mutationFn: (docs) => api(`/admin/${name}/order`, { method: "PUT", body: { ids: docs.map((d) => d._id) } }),
    onMutate: async (docs) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData(key);
      client.setQueryData(key, docs);
      return { previous };
    },
    onError: (e, docs, context) => {
      client.setQueryData(key, context.previous);
      fail(e);
    },
    onSettled: settled,
  });

  // Swaps two visible rows inside the full list, so filtering never scrambles hidden rows.
  const move = (all, visible, i, d) => {
    const next = [...all];
    const a = next.indexOf(visible[i]);
    const b = next.indexOf(visible[i + d]);
    [next[a], next[b]] = [next[b], next[a]];
    reorder.mutate(next);
  };

  const create = () =>
    setEditing({
      published: true,
      ...(name === "varieties" && { crop: filter }),
      ...(name === "features" && { icon: "sun" }),
    });

  const add = <button type="button" className="btn-primary" onClick={create}><FiPlus aria-hidden />{t(W.add)}</button>;

  return (
    <>
      <Title level={embedded ? 2 : 1} hint={HINTS[name]} actions={add}>{t(W[name])}</Title>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input className="input max-w-xs" type="search" aria-label={t(W.search)} placeholder={t(W.search)} value={search} onChange={(e) => setSearch(e.target.value)} />
        {name === "varieties" && (
          <div className="flex flex-wrap gap-2" role="group" aria-label={t(W.crops)}>
            {[{ value: "", label: t(["All crops", "كل المحاصيل"]) }, ...cropOptions].map((o) => (
              <button key={o.value} type="button" className="chip" aria-pressed={filter === o.value} onClick={() => setFilter(o.value)}>
                {o.label}
                <span className="opacity-60">{(query.data || []).filter((d) => !o.value || d.crop === o.value).length}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <State query={query}>
        {(all) => {
          const term = search.trim().toLowerCase();
          const visible = all.filter(
            (d) => (!filter || d.crop === filter) && (!term || Object.values(d[config.title] || {}).join("\n").toLowerCase().includes(term)),
          );
          if (!visible.length) return <p className="empty">{t(W.empty)}</p>;
          return (
            <ul className="panel rows">
              {visible.map((doc, i) => (
                <motion.li layout="position" key={doc._id} className="row">
                  {config.image && (
                    <Thumb
                      id={config.image(doc, crops.data?.find((c) => c._id === doc.crop), all.filter((d) => d.crop === doc.crop).indexOf(doc))}
                      className="size-12"
                    />
                  )}
                  <div className="min-w-40 flex-1">
                    <div className="truncate font-semibold">{label(doc)}</div>
                    <div className="truncate text-xs text-ink/55">
                      {name === "varieties" && cropOptions.find((o) => o.value === doc.crop)?.label}
                      {name === "regions" && (doc.countries?.[lang] || doc.countries?.en)}
                      {name === "features" && (doc.text?.[lang] || doc.text?.en)}
                    </div>
                  </div>
                  {name === "varieties" && <SeasonStrip seasons={doc.seasons} />}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(doc.published)}
                    aria-label={`${t(W.published)}: ${label(doc)}`}
                    disabled={save.isPending}
                    onClick={() => save.mutate({ ...doc, published: !doc.published })}
                    className="flex min-h-9 w-28 items-center gap-2 text-xs text-ink/60"
                  >
                    <span className={`flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${doc.published ? "justify-end bg-brand" : "justify-start bg-line"}`}>
                      <motion.span layout className="size-4 rounded-full bg-white shadow" />
                    </span>
                    {doc.published ? t(W.published) : t(W.hidden)}
                  </button>
                  <div className="flex gap-0.5">
                    <button type="button" className="icon-btn" disabled={i === 0 || Boolean(term)} onClick={() => move(all, visible, i, -1)} aria-label={t(W.up)}><FiArrowUp /></button>
                    <button type="button" className="icon-btn" disabled={i === visible.length - 1 || Boolean(term)} onClick={() => move(all, visible, i, 1)} aria-label={t(W.down)}><FiArrowDown /></button>
                    <button type="button" className="icon-btn" onClick={() => setEditing(doc)} aria-label={`${t(W.edit)} ${label(doc)}`}><FiEdit2 /></button>
                    <button type="button" className="icon-btn text-red-700" onClick={() => window.confirm(t(W.confirmDelete)) && remove.mutate(doc._id)} aria-label={`${t(W.delete)} ${label(doc)}`}><FiTrash2 /></button>
                  </div>
                </motion.li>
              ))}
            </ul>
          );
        }}
      </State>
      {editing && (
        <Modal title={editing._id ? label(editing) : t(W.add)} onClose={() => setEditing(null)}>
          <form onSubmit={(e) => { e.preventDefault(); save.mutate(editing); }} className="space-y-4">
            <div className="card"><Fields fields={fields} value={editing} onChange={setEditing} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>{t(W.cancel)}</button>
              <button className="btn-primary" disabled={save.isPending}><FiSave aria-hidden />{save.isPending ? t(W.saving) : t(W.save)}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
