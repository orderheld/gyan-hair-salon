"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Geburtsdatum als Textfeld «TT.MM.JJJJ» mit Zahlentastatur.
 * Das native Datumsfeld startet auf dem Handy beim heutigen Tag, man muss Jahrzehnte zurückblättern.
 * Hier tippt man 8 Ziffern, die Punkte kommen von selbst. Nach aussen geht immer JJJJ-MM-TT (oder "").
 */
type Props = {
  id: string;
  value: string;
  onChange: (iso: string) => void;
  placeholder: string;
  invalidMessage: string;
  readOnly?: boolean;
  required?: boolean;
  className?: string;
};

const pad = (n: string) => n.padStart(2, "0");

export function isoFromText(text: string): string {
  const t = text.trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  let y: string, mo: string, d: string;
  if (m) [, y, mo, d] = m;
  else if ((m = t.match(/^(\d{1,2})[./\-\s](\d{1,2})[./\-\s](\d{4})$/))) [, d, mo, y] = m;
  else if ((m = t.match(/^(\d{2})(\d{2})(\d{4})$/))) [, d, mo, y] = m;
  else return "";
  const iso = `${y}-${pad(mo)}-${pad(d)}`;
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return "";
  if (iso < "1900-01-01" || date.getTime() > Date.now()) return "";
  return iso;
}

const textFromIso = (iso: string) => {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
};

/** Beim Tippen Punkte ergänzen: «12» → «12.», «12051990» → «12.05.1990» */
function autoFormat(next: string, prev: string): string {
  const typing = next.length > prev.length;
  let v = next.replace(/[^\d.]/g, "").replace(/\.{2,}/g, ".");
  if (/^\d{3,8}$/.test(v)) v = `${v.slice(0, 2)}.${v.slice(2, 4)}${v.length > 4 ? `.${v.slice(4)}` : ""}`;
  else if (/^\d{1,2}\.\d{3,6}$/.test(v)) {
    const [a, b] = v.split(".");
    v = `${a}.${b.slice(0, 2)}.${b.slice(2)}`;
  }
  if (typing && (/^\d{2}$/.test(v) || /^\d{1,2}\.\d{2}$/.test(v))) v += ".";
  return v.slice(0, 10);
}

export function BirthDateInput({ id, value, onChange, placeholder, invalidMessage, readOnly, required, className = "input" }: Props) {
  const [text, setText] = useState(() => textFromIso(value));
  const ref = useRef<HTMLInputElement>(null);

  // Wert von aussen (Konto, wiederhergestellte Buchung) übernehmen
  useEffect(() => {
    if (value && value !== isoFromText(text)) setText(textFromIso(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    ref.current?.setCustomValidity(text && !isoFromText(text) ? invalidMessage : "");
  }, [text, invalidMessage]);

  return (
    <input
      ref={ref}
      id={id}
      className={className}
      type="text"
      inputMode="numeric"
      autoComplete="bday"
      placeholder={placeholder}
      maxLength={10}
      required={required}
      readOnly={readOnly}
      value={text}
      onChange={(e) => {
        const raw = e.target.value;
        // Autofill liefert oft «1990-05-12»: direkt übernehmen
        const next = /^\d{4}-\d{1,2}-\d{1,2}$/.test(raw.trim()) ? textFromIso(isoFromText(raw)) || raw : autoFormat(raw, text);
        setText(next);
        onChange(isoFromText(next));
      }}
    />
  );
}
