"use client";

import { useRouter } from "next/navigation";
import { BirthDateInput } from "./BirthDateInput";
import { useState } from "react";
import { toast } from "@/components/ui/Toast";

type Texts = { details: string; detailsHint: string; detailsSave: string; detailsSaving: string; detailsSaved: string; emailFixed: string; name: string; phone: string; birthDate: string };

/** «Meine Angaben»: Name, Telefon, Geburtsdatum fürs ganze Konto ändern. Die E-Mail bleibt fix. */
export function AccountDetails({ locale, t, email, initial }: { locale: string; t: Texts; email: string; initial: { name: string; phone: string; birthDate: string } }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, locale }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg({ ok: false, text: data.error ?? "Error" });
        toast(data.error ?? "Error", "error");
      } else {
        setMsg({ ok: true, text: t.detailsSaved });
        toast(t.detailsSaved);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="account-details" onSubmit={save}>
      {t.detailsHint && <p className="muted small">{t.detailsHint}</p>}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="acc-name">{t.name}</label>
          <input id="acc-name" className="input" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="acc-email">{t.emailFixed}</label>
          <input id="acc-email" className="input" type="email" value={email} readOnly />
        </div>
        <div className="field">
          <label htmlFor="acc-phone">{t.phone}</label>
          <input id="acc-phone" className="input" type="tel" required autoComplete="tel" maxLength={30} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="acc-birth">{t.birthDate}</label>
          <BirthDateInput
            id="acc-birth"
            required
            placeholder={locale === "fr" ? "JJ.MM.AAAA" : locale === "en" ? "DD.MM.YYYY" : "TT.MM.JJJJ"}
            invalidMessage={locale === "fr" ? "Date invalide (JJ.MM.AAAA)" : locale === "en" ? "Invalid date (DD.MM.YYYY)" : "Ungültiges Datum (TT.MM.JJJJ)"}
            value={form.birthDate}
            onChange={(v) => setForm((f) => ({ ...f, birthDate: v }))}
          />
        </div>
      </div>
      {msg && <div className={`alert ${msg.ok ? "alert-ok" : "alert-error"}`} role="status">{msg.text}</div>}
      <button className="btn btn-dark" type="submit" disabled={busy}>{busy ? t.detailsSaving : t.detailsSave}</button>
    </form>
  );
}
