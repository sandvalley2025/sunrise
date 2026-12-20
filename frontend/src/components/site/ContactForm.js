"use client";

import { useState } from "react";
import { FiSend } from "react-icons/fi";

export default function ContactForm({ lang, countries, crops, t }) {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim() || !/^\S+@\S+\.\S+$/.test(data.email.trim()) || !data.message.trim()) {
      setStatus("invalid");
      return;
    }
    setSending(true);
    setStatus("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, lang }),
      });
      if (res.ok) form.reset();
      setStatus(res.ok ? "sent" : res.status === 429 ? "busy" : res.status === 400 ? "invalid" : "failed");
    } catch {
      setStatus("failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="form" noValidate onSubmit={submit}>
      <label className="fld"><span>{t.name}</span><input name="name" type="text" required autoComplete="name" maxLength={120} /></label>
      <label className="fld"><span>{t.email}</span><input name="email" type="email" required autoComplete="email" dir="ltr" maxLength={200} /></label>
      <label className="fld"><span>{t.phone}</span><input name="phone" type="tel" autoComplete="tel" dir="ltr" maxLength={40} /></label>
      <label className="fld">
        <span>{t.country}</span>
        <select name="country">{countries.map((name) => <option key={name} value={name}>{name}</option>)}</select>
      </label>
      <label className="fld full">
        <span>{t.crop}</span>
        <select name="crop">
          <option value="">{t.any}</option>
          {crops.map((crop) => <option key={crop.id} value={crop.name}>{crop.name}</option>)}
        </select>
      </label>
      <label className="fld full"><span>{t.message}</span><textarea name="message" required maxLength={4000} /></label>
      <div className="hp" aria-hidden="true"><input name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
      <div className="full fsub">
        <button className="btn" type="submit" disabled={sending}>
          <span>{sending ? t.sending : t.send}</span><span className="ar" aria-hidden="true"><FiSend className="flip" /></span>
        </button>
      </div>
      <div className={status && status !== "sent" ? "fst bad" : "fst"} role="status" aria-live="polite">
        {status ? t[status] : ""}
      </div>
    </form>
  );
}
