"use client";

import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import Fields from "./Fields";
import { useUi } from "./Providers";
import Resource from "./Resource";
import SaveBar from "./SaveBar";
import { SECTIONS } from "./schemas";
import { State, Title } from "./ui";
import { useSingleton, useSingletonQuery } from "./useSingleton";
import { W } from "./words";

function Form({ section, data }) {
  const { t } = useUi();
  const form = useSingleton("content", data, section.parts.flatMap((p) => p.fields));
  return (
    <form onSubmit={form.submit} className="space-y-4">
      {section.parts.map((p) => (
        <section key={p.label[0]} className="card">
          <h2 className="mb-4 text-base font-semibold">{t(p.label)}</h2>
          <Fields fields={p.fields} value={form.value} onChange={form.onChange} />
        </section>
      ))}
      <SaveBar form={form} className="rounded-2xl border" />
    </form>
  );
}

/** One website section: its texts and photos, then its cards if it has any. */
export default function Section({ name }) {
  const { t } = useUi();
  const section = SECTIONS[name];
  const query = useSingletonQuery("content");
  const links = section.links?.map((tab) => (
    <Link key={tab} href={`/dashboard/${tab}`} className="btn-ghost">
      {t(W[tab])}<FiArrowUpRight aria-hidden className="rtl:-scale-x-100" />
    </Link>
  ));
  return (
    <div className="max-w-4xl">
      <Title hint={section.hint} actions={links}>{t(W[name])}</Title>
      <State query={query}>{(data) => <Form section={section} data={data} />}</State>
      {section.resource && (
        <div className="mt-10">
          <Resource name={section.resource} embedded />
        </div>
      )}
    </div>
  );
}
