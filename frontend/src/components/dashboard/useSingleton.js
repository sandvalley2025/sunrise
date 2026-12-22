"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useData } from "./Data";
import { useDrafts } from "./Drafts";
import { get, set } from "./Fields";
import { useUi } from "./Providers";
import { W } from "./words";

export const useSingletonQuery = (name) => useQuery({ queryKey: [`/admin/${name}`], queryFn: () => api(`/admin/${name}`) });

const apply = (data, changes) => Object.entries(changes).reduce((next, [path, value]) => set(next, path, value), data);

/**
 * Editing for "content" or "settings", limited to `fields`: what they show, change and save.
 * The API merges top-level keys, so only the touched keys are sent, built on the latest stored data.
 */
export function useSingleton(name, data, fields) {
  const { t, notify } = useUi();
  const client = useQueryClient();
  const { changed } = useData();
  const { drafts, edit, drop } = useDrafts();
  const names = fields.map((field) => field.name);
  const changes = Object.fromEntries(Object.entries(drafts[name] || {}).filter(([path]) => names.includes(path)));
  const dirty = Object.keys(changes).length > 0;
  const value = apply(data, changes);

  const save = useMutation({
    mutationFn: (sent) => {
      const next = apply(client.getQueryData([`/admin/${name}`]) || data, sent);
      const keys = new Set(Object.keys(sent).map((path) => path.split(".")[0]));
      return api(`/admin/${name}`, { method: "PUT", body: Object.fromEntries([...keys].map((key) => [key, next[key]])) });
    },
    // One save at a time across sections: two sections can share a top-level key (the menu labels).
    scope: { id: name },
    onSuccess: (stored, sent) => {
      client.setQueryData([`/admin/${name}`], stored);
      changed(name, { stored: true });
      drop(name, sent);
      notify(t(W.saved));
    },
    onError: (e) => notify(e.message, true),
  });

  return {
    value,
    dirty,
    saving: save.isPending,
    onChange: (next) => edit(name, Object.fromEntries(names.filter((n) => get(next, n) !== get(value, n)).map((n) => [n, get(next, n)]))),
    discard: () => drop(name, changes),
    submit: (e) => {
      e.preventDefault();
      if (dirty) save.mutate(changes);
    },
  };
}
