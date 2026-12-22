"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FiSend } from "react-icons/fi";
import { api } from "./api";
import Fields from "./Fields";
import { useUi } from "./Providers";
import SaveBar from "./SaveBar";
import { SETTINGS_GROUPS } from "./schemas";
import { State, Title } from "./ui";
import { useSingleton, useSingletonQuery } from "./useSingleton";
import { W } from "./words";

const ALL = SETTINGS_GROUPS.flatMap((g) => g.fields);

function Editor({ data }) {
  const { t, notify } = useUi();
  const [active, setActive] = useState(SETTINGS_GROUPS[0].key);
  const form = useSingleton("settings", data, ALL);
  const group = SETTINGS_GROUPS.find((g) => g.key === active);
  const test = useMutation({
    mutationFn: (channel) => api(`/admin/settings/test/${channel}`, { method: "POST" }),
    onSuccess: () => notify(t(["Test sent", "تم إرسال الاختبار"])),
    onError: (e) => notify(e.message, true),
  });

  const fields = group.fields.map((field) =>
    field.type === "secret" ? { ...field, saved: data.secrets?.[field.name.split(".")[1]] } : field,
  );

  return (
    <form onSubmit={form.submit}>
      <Title hint={["Site identity, search, tracking and where enquiries are sent.", "هوية الموقع والبحث والتتبع ووجهة الرسائل."]}>{t(W.settings)}</Title>
      <div className="grid items-start gap-4 lg:grid-cols-[190px_minmax(0,1fr)]">
        <div className="flex flex-wrap gap-1 lg:sticky lg:top-6 lg:flex-col" role="tablist">
          {SETTINGS_GROUPS.map((g) => (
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
            <Fields fields={fields} value={form.value} onChange={form.onChange} />
            {group.test && (
              <div className="mt-5 border-t border-line pt-4">
                <button type="button" className="btn-ghost" disabled={form.dirty || test.isPending} onClick={() => test.mutate(group.test)}>
                  <FiSend aria-hidden />{t(["Send a test", "إرسال اختبار"])}
                </button>
                {form.dirty && <p className="mt-2 text-xs text-ink/60">{t(["Save before testing.", "احفظ قبل الاختبار."])}</p>}
              </div>
            )}
          </div>
          <SaveBar form={form} className="rounded-b-2xl border-t" />
        </div>
      </div>
    </form>
  );
}

export default function Settings() {
  const query = useSingletonQuery("settings");
  return <State query={query}>{(data) => <Editor data={data} />}</State>;
}
