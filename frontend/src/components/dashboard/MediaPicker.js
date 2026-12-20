"use client";

import { useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FiUpload } from "react-icons/fi";
import { api } from "./api";
import { useData } from "./Data";
import { useUi } from "./Providers";
import { Modal, State } from "./ui";
import { W } from "./words";

export const useMedia = () => useQuery({ queryKey: ["/admin/media"], queryFn: () => api("/admin/media") });

export function useUpload(onUploaded) {
  const { t, notify } = useUi();
  const { changed } = useData();
  return useMutation({
    mutationFn: (files) => {
      const body = new FormData();
      for (const file of files) body.append("files", file);
      return api("/admin/media", { method: "POST", body });
    },
    onSuccess: async (made) => {
      await changed("media");
      onUploaded?.(made);
      notify(t(W.saved));
    },
    onError: (e) => notify(e.message, true),
  });
}

export function UploadButton({ onUploaded }) {
  const { t } = useUi();
  const input = useRef(null);
  const upload = useUpload(onUploaded);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files.length) upload.mutate([...e.target.files]);
          e.target.value = "";
        }}
      />
      <button type="button" className="btn-primary" disabled={upload.isPending} onClick={() => input.current.click()}>
        <FiUpload aria-hidden />
        {upload.isPending ? t(W.saving) : t(W.upload)}
      </button>
    </>
  );
}

export function Thumb({ id, className = "size-20" }) {
  const media = useMedia().data?.find((m) => m.id === id);
  if (!media) return <span className={`${className} inline-block rounded-xl border border-dashed border-line bg-mist`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media.thumb} alt={media.alt?.en || ""} className={`${className} rounded-xl border border-line bg-white object-cover`} />;
}

export default function MediaPicker({ onPick, onClose }) {
  const { t } = useUi();
  const query = useMedia();
  return (
    <Modal title={t(W.chooseImage)} onClose={onClose}>
      <div className="mb-4"><UploadButton onUploaded={(made) => onPick(made[0].id)} /></div>
      <State query={query}>
        {(items) => (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((m) => (
              <button key={m.id} type="button" onClick={() => onPick(m.id)} className="overflow-hidden rounded-xl border border-line bg-white hover:border-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.thumb} alt={m.alt?.en || m.originalName} className="h-28 w-full object-cover" />
                <span className="block truncate px-2 py-1 text-xs">{m.originalName}</span>
              </button>
            ))}
          </div>
        )}
      </State>
    </Modal>
  );
}
