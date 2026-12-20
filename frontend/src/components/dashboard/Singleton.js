"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiSave, FiSend } from "react-icons/fi";
import { api } from "./api";
import { useData } from "./Data";
import Fields from "./Fields";
import { useUi } from "./Providers";
import { CONTENT_GROUPS, SETTINGS_GROUPS } from "./schemas";
import { State, Title } from "./ui";
import { W } from "./words";

function Editor({ name, data }) {
  const { t, notify } = useUi();
  const client = useQueryClient();
  const { changed } = useData();
  const groups = name === "content" ? CONTENT_GROUPS : SETTINGS_GROUPS;
  const [active, setActive] = useState(groups[0].key);
  const [draft, setDraft] = useState(null);
  const value = draft || data;
  const group = groups.find((g) => g.key === active);

  useEffect(() => {
    if (!draft) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);

  const save = useMutation({
    mutationFn: (body) => api(`/admin/${name}`, { method: "PUT", body }),
    onSuccess: (next, sent) => {
      client.setQueryData([`/admin/${name}`], next);
      changed(name, { stored: true });
      setDraft((current) => (current === sent ? null : current)); // keep what was typed while saving
      notify(t(W.saved));
    },
    onError: (e) => notify(e.message, true),
  });
  const test = useMutation({
    mutationFn: (channel) => api(`/admin/settings/test/${channel}`, { method: "POST" }),
    onSuccess: () => notify(t(["Test sent", "تم إرسال الاختبار"])),
    onError: (e) => notify(e.message, true),
  });

  const fields = group.fields.map((field) =>
    field.type === "secret" ? { ...field, saved: data.secrets?.[field.name.split(".")[1]] } : field,
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (draft) save.mutate(draft); }}>
      <Title
        hint={name === "content" ? ["Every text and photo on the page, in both languages.", "كل نصوص وصور الصفحة باللغتين."] : ["Site identity, search, tracking and where enquiries are sent.", "هوية الموقع والبحث والتتبع ووجهة الرسائل."]}
      >
        {t(W[name])}
      </Title>
      <div className="grid items-start gap-4 lg:grid-cols-[190px_minmax(0,1fr)]">
        <div className="flex flex-wrap gap-1 lg:sticky lg:top-6 lg:flex-col" role="tablist">
          {groups.map((g) => (
            <button
              key={g.key}
              type="button"
              role="tab"
              aria-selected={g.key === active}
              onClick={() => setActive(g.key)}
              className={`rounded-lg px-3 py-2 text-start font-medium transition-colors ${g.key === active ? "bg-brand-dark text-white" : "text-ink/70 hover:bg-white"}`}
            >
              {t(g.label)}
            </button>
          ))}
        </div>
        <div className="min-w-0 max-w-4xl rounded-2xl border border-line bg-white">
          <div className="p-5">
            <h2 className="mb-4 text-base font-semibold">{t(group.label)}</h2>
            <Fields fields={fields} value={value} onChange={setDraft} />
            {group.test && (
              <div className="mt-5 border-t border-line pt-4">
                <button type="button" className="btn-ghost" disabled={Boolean(draft) || test.isPending} onClick={() => test.mutate(group.test)}>
                  <FiSend aria-hidden />{t(["Send a test", "إرسال اختبار"])}
                </button>
                {draft && <p className="mt-2 text-xs text-ink/60">{t(["Save before testing.", "احفظ قبل الاختبار."])}</p>}
              </div>
            )}
          </div>
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-line bg-white/90 px-5 py-3 backdrop-blur">
            <span className={draft ? "font-medium text-sun" : "text-ink/45"}>
              {draft ? t(["Unsaved changes", "تغييرات غير محفوظة"]) : t(["No changes", "لا توجد تغييرات"])}
            </span>
            <div className="flex gap-2">
              {draft && <button type="button" className="btn-ghost" onClick={() => setDraft(null)}>{t(["Discard", "تجاهل"])}</button>}
              <button className="btn-primary" disabled={!draft || save.isPending}><FiSave aria-hidden />{save.isPending ? t(W.saving) : t(W.save)}</button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

export default function Singleton({ name }) {
  const query = useQuery({ queryKey: [`/admin/${name}`], queryFn: () => api(`/admin/${name}`) });
  return <State query={query}>{(data) => <Editor name={name} data={data} />}</State>;
}
