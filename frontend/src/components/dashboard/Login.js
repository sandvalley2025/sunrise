"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiAlertCircle, FiEye, FiEyeOff, FiGlobe, FiLock, FiLogIn, FiMail } from "react-icons/fi";
import { api } from "./api";
import { usePublicSite } from "./Data";
import Logo from "./Logo";
import { useUi } from "./Providers";
import { W } from "./words";

export default function Login() {
  const { t, toggleLang } = useUi();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const hero = usePublicSite((site) => ({ src: site.content.hero.image?.src, title: site.content.hero.title }));

  // A valid refresh cookie signs the admin straight in.
  useEffect(() => {
    api("/auth/refresh", { method: "POST", retry: false })
      .then(() => window.location.replace("/dashboard"))
      .catch(() => {});
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/login", { method: "POST", body: Object.fromEntries(new FormData(event.currentTarget)) });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load drops cached admin data
      window.location.assign("/dashboard");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-mist lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-brand-dark lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {hero.data?.src && <img src={hero.data.src} alt="" className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 bg-linear-to-t from-brand-dark/90 via-brand-dark/20 to-transparent" />
        <p className="absolute inset-x-10 bottom-10 max-w-md text-3xl leading-snug font-medium text-white">{hero.data?.title}</p>
      </div>
      <div className="flex items-center justify-center p-4">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-white p-7"
      >
        <div className="flex justify-end">
          <button type="button" className="btn-ghost" onClick={toggleLang}><FiGlobe aria-hidden />{t(W.language)}</button>
        </div>
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo className="h-28" />
          <h1 className="text-xl font-semibold">{t(["Sign in to the dashboard", "الدخول إلى لوحة التحكم"])}</h1>
        </div>
        <label className="block space-y-1">
          <span className="flex items-center gap-2 font-medium"><FiMail aria-hidden />{t(["Email", "البريد الإلكتروني"])}</span>
          <input className="input" name="email" type="email" autoComplete="username" dir="ltr" required />
        </label>
        <div className="space-y-1">
          <label htmlFor="password" className="flex items-center gap-2 font-medium"><FiLock aria-hidden />{t(["Password", "كلمة المرور"])}</label>
          <div className="flex gap-2" dir="ltr">
            <input id="password" className="input" name="password" type={show ? "text" : "password"} autoComplete="current-password" required />
            <button type="button" className="icon-btn size-10 shrink-0 rounded-xl" aria-pressed={show} aria-label={t(["Show password", "إظهار كلمة المرور"])} onClick={() => setShow(!show)}>
              {show ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
            </button>
          </div>
        </div>
        {error && <p role="alert" className="flex items-center gap-2 text-red-700"><FiAlertCircle aria-hidden />{error}</p>}
        <button className="btn-primary w-full" disabled={busy}><FiLogIn aria-hidden className="rtl:-scale-x-100" />{t(["Sign in", "دخول"])}</button>
      </motion.form>
      </div>
    </main>
  );
}
