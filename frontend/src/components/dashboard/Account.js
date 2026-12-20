"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { useUi } from "./Providers";
import { Title } from "./ui";
import { W } from "./words";

const INPUTS = [
  ["current", ["Current password", "كلمة المرور الحالية"]],
  ["next", ["New password", "كلمة المرور الجديدة"]],
  ["repeat", ["Repeat new password", "تأكيد كلمة المرور"]],
];

export default function Account() {
  const { t, notify } = useUi();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api("/auth/me") });
  const change = useMutation({
    mutationFn: (body) => api("/auth/password", { method: "POST", body }),
    onSuccess: () => notify(t(W.saved)),
    onError: (e) => notify(e.message, true),
  });
  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const { current, next, repeat } = Object.fromEntries(new FormData(form));
    if (next !== repeat) return notify(t(["The new passwords do not match", "كلمتا المرور غير متطابقتين"]), true);
    change.mutate({ current, next }, { onSuccess: () => form.reset() });
  };
  return (
    <>
      <Title hint={["Your sign-in details.", "بيانات دخولك."]}>{t(W.account)}</Title>
      <div className="card mb-4 flex max-w-md items-center gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-dark text-lg font-semibold text-white">{me.data?.email?.charAt(0).toUpperCase()}</span>
        <span className="min-w-0 truncate font-medium" dir="ltr">{me.data?.email}</span>
      </div>
      <form onSubmit={submit} className="card max-w-md space-y-3">
        <h2 className="text-base font-semibold">{t(["Change password", "تغيير كلمة المرور"])}</h2>
        {INPUTS.map(([name, label]) => (
          <label key={name} className="block space-y-1">
            <span className="font-semibold">{t(label)}</span>
            <input className="input" name={name} type="password" dir="ltr" required autoComplete={name === "current" ? "current-password" : "new-password"} />
          </label>
        ))}
        <p className="text-xs text-ink/60">
          {t(["8 or more characters with a letter and a number. Other devices are signed out.", "٨ أحرف على الأقل مع حرف ورقم. سيتم تسجيل خروج الأجهزة الأخرى."])}
        </p>
        <button className="btn-primary" disabled={change.isPending}>{t(W.save)}</button>
      </form>
    </>
  );
}
