"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useData } from "./Data";
import { useUi } from "./Providers";
import { Modal, State, Title } from "./ui";
import { W } from "./words";

const STATUS = { sent: ["sent", "أُرسلت"], failed: ["failed", "فشلت"], pending: ["pending", "قيد الإرسال"] };
const CHANNELS = [["email", ["Email", "البريد"]], ["telegram", ["Telegram", "تيليجرام"]]];
const FILTERS = [["", ["All", "الكل"]], ["unread", ["Unread", "غير مقروءة"]], ["read", ["Read", "مقروءة"]]];

function Delivery({ delivery }) {
  const { t } = useUi();
  return CHANNELS.map(([key, label]) => {
    const status = delivery?.[key]?.status || "pending";
    if (status === "off") return null;
    return (
      <span key={key} title={delivery?.[key]?.error} className={`rounded-full px-2 py-0.5 text-xs ${status === "failed" ? "bg-red-100 text-red-800" : "bg-mist"}`}>
        {t(label)}: {t(STATUS[status])}
      </span>
    );
  });
}

export default function Messages() {
  const { t, lang, notify } = useUi();
  const client = useQueryClient();
  const { changed } = useData();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [open, setOpen] = useState(null);

  const url = `/admin/messages?${new URLSearchParams({ status, search, page })}`;
  const query = useQuery({ queryKey: ["messages", url], queryFn: () => api(url), placeholderData: keepPreviousData, staleTime: 60_000, refetchInterval: 60_000 });
  // Deleting or reading the last rows of the last page leaves `page` past the end, with no pager to get back.
  if (query.data && !query.isFetching && page > query.data.pages) setPage(query.data.pages);
  const refresh = () => changed("messages");
  const fail = (e) => notify(e.message, true);
  const mark = useMutation({
    mutationFn: (body) => api("/admin/messages", { method: "PATCH", body }),
    onMutate: ({ ids, read }) =>
      client.setQueryData(["messages", url], (old) => old && { ...old, items: old.items.map((m) => (ids.includes(m._id) ? { ...m, read } : m)) }),
    onError: fail,
    onSettled: refresh,
  });
  const remove = useMutation({
    mutationFn: (ids) => api("/admin/messages", { method: "DELETE", body: { ids } }),
    onSuccess: () => {
      setSelected([]);
      setOpen(null);
    },
    onError: fail,
    onSettled: refresh,
  });
  const resend = useMutation({
    mutationFn: (id) => api(`/admin/messages/${id}/resend`, { method: "POST" }),
    onSuccess: () => setOpen(null),
    onError: fail,
    onSettled: refresh,
  });

  const date = (value) => new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  const openMessage = (m) => {
    setOpen(m);
    if (!m.read) mark.mutate({ ids: [m._id], read: true });
  };
  const confirmRemove = (ids) => window.confirm(t(W.confirmDelete)) && remove.mutate(ids);
  const filterBy = (value) => {
    setStatus(value);
    setPage(1);
    setSelected([]);
  };
  const details = open && [
    [["Email", "البريد"], <a key="email" className="break-all underline" href={`mailto:${open.email}`}>{open.email}</a>],
    [["Phone", "الهاتف"], open.phone],
    [["Country", "الدولة"], open.country],
    [["Crop", "المحصول"], open.crop],
    [["Received", "وصلت"], date(open.createdAt)],
  ];

  return (
    <>
      <Title hint={["Enquiries from the contact form.", "الاستفسارات الواردة من نموذج التواصل."]}>{t(W.messages)}</Title>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} className="chip" onClick={() => filterBy(value)}>
            {t(label)}
          </button>
        ))}
        <input className="input ms-auto max-w-xs" type="search" aria-label={t(W.search)} placeholder={t(W.search)} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>
      {selected.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <strong>{selected.length}</strong>
          <button type="button" className="btn-ghost" onClick={() => mark.mutate({ ids: selected, read: true })}>{t(["Mark read", "تعليم كمقروءة"])}</button>
          <button type="button" className="btn-ghost" onClick={() => mark.mutate({ ids: selected, read: false })}>{t(["Mark unread", "تعليم كغير مقروءة"])}</button>
          <button type="button" className="btn-danger" onClick={() => confirmRemove(selected)}>{t(W.delete)}</button>
        </div>
      )}
      <State query={query}>
        {({ items, pages }) => (
          <>
            {!items.length && <p className="empty">{t(W.empty)}</p>}
            <ul className={items.length ? "panel rows" : "hidden"}>
              {items.map((m) => (
                <li key={m._id} className={`row flex-nowrap items-start ${m.read ? "" : "bg-brand/10"}`}>
                  <label className="-m-2 shrink-0 cursor-pointer p-2">
                    <input type="checkbox" className="mt-1 block size-5 accent-brand" aria-label={m.name} checked={selected.includes(m._id)} onChange={(e) => setSelected(e.target.checked ? [...selected, m._id] : selected.filter((id) => id !== m._id))} />
                  </label>
                  <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full font-semibold text-white ${m.read ? "bg-brand-dark" : "bg-sun"}`}>{m.name.trim().charAt(0).toUpperCase()}</span>
                  <button type="button" className="min-w-0 flex-1 text-start" onClick={() => openMessage(m)}>
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className={m.read ? "font-medium" : "font-bold"}>{m.name}</span>
                      <span className="text-xs text-ink/60">{date(m.createdAt)}</span>
                    </span>
                    <span className="block truncate text-xs text-ink/60" dir="ltr">{m.email} {m.phone}</span>
                    <span className="block truncate" dir="auto">{m.message}</span>
                    <span className="mt-1 flex flex-wrap gap-1"><Delivery delivery={m.delivery} /></span>
                  </button>
                </li>
              ))}
            </ul>
            {pages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button type="button" className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t(["Previous", "السابق"])}</button>
                <span>{page} / {pages}</span>
                <button type="button" className="btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t(["Next", "التالي"])}</button>
              </div>
            )}
          </>
        )}
      </State>
      {open && (
        <Modal title={open.name} onClose={() => setOpen(null)}>
          <div className="card space-y-3">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {details.map(([label, value]) => (
                <div key={label[0]} className="contents">
                  <dt className="font-semibold">{t(label)}</dt>
                  <dd><bdi>{value || "—"}</bdi></dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-wrap break-words rounded-xl bg-mist p-3" dir="auto">{open.message}</p>
            <div className="flex flex-wrap gap-1"><Delivery delivery={open.delivery} /></div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => { mark.mutate({ ids: [open._id], read: false }); setOpen(null); }}>{t(["Mark unread", "تعليم كغير مقروءة"])}</button>
            <button type="button" className="btn-ghost" disabled={resend.isPending} onClick={() => resend.mutate(open._id)}>{t(["Send notifications again", "إعادة إرسال الإشعارات"])}</button>
            <button type="button" className="btn-danger" onClick={() => confirmRemove([open._id])}>{t(W.delete)}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
