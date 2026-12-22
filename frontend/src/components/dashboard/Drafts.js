"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

// Unsaved edits, kept above the pages so that moving between tabs does not lose them.
// Shape: { content: { "hero.title": value }, settings: { "mail.to": value } }
const Drafts = createContext(null);
export const useDrafts = () => useContext(Drafts);

export function DraftsProvider({ children }) {
  const [drafts, setDrafts] = useState({});

  const edit = useCallback((name, changes) => setDrafts((all) => ({ ...all, [name]: { ...all[name], ...changes } })), []);

  /** Removes these edits, keeping any field that was typed in again since `changes` was taken. */
  const drop = useCallback((name, changes) => {
    setDrafts((all) => {
      const left = Object.entries(all[name] || {}).filter(([path, value]) => !(path in changes) || changes[path] !== value);
      return { ...all, [name]: Object.fromEntries(left) };
    });
  }, []);

  const dirty = Object.values(drafts).some((changes) => Object.keys(changes).length);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return <Drafts.Provider value={{ drafts, edit, drop }}>{children}</Drafts.Provider>;
}
