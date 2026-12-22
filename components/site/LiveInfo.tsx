"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Day = { date: string; times: string[] };
type Live = { status: string | null; isOpen: boolean; slot: string; times?: { today: Day; tomorrow: Day; next?: Day; service: string } | null };

// Eine Anfrage pro Seitenaufruf, auch wenn mehrere Teile die Angaben brauchen
let pending: Promise<Live | null> | null = null;
let pendingLocale = "";
function loadLive(locale: string) {
  if (!pending || pendingLocale !== locale) {
    pendingLocale = locale;
    pending = fetch(`/api/live?l=${locale}`, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Live>) : null))
      .catch(() => null);
    setTimeout(() => (pending = null), 60_000);
  }
  return pending;
}

function useLive(locale: string) {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    let alive = true;
    loadLive(locale).then((v) => alive && setLive(v));
    return () => {
      alive = false;
    };
  }, [locale]);
  return live;
}

/** «Jetzt offen · bis 19:00», erscheint sanft, sobald die Angabe da ist. Der Platz ist reserviert, damit nichts springt. */
export function LiveChip({ locale }: { locale: string }) {
  const live = useLive(locale);
  return (
    <span className="live-chip-slot">
      {live?.status && (
        <span className={`live-chip live-fade${live.isOpen ? " is-open" : ""}`}>
          <i aria-hidden />
          {live.status}
        </span>
      )}
    </span>
  );
}

/** Nächster freier Termin; bis die Angabe da ist, steht der neutrale Text */
export function LiveSlot({ locale, fallback }: { locale: string; fallback: string }) {
  const live = useLive(locale);
  return <strong className={live ? "live-fade" : undefined}>{live?.slot ?? fallback}</strong>;
}

/**
 * Freie Zeiten heute und morgen als Knöpfe. Ein Tipp öffnet die Buchung mit Leistung, Tag und Zeit schon gewählt.
 * Gibt es heute und morgen nichts mehr, bleibt der Block leer (der Buchungsknopf daneben reicht).
 */
export function LiveTimes({ locale, bookHref, labels }: { locale: string; bookHref: string; labels: { title: string; today: string; tomorrow: string; more: string } }) {
  const live = useLive(locale);
  const t = live?.times;
  const intl = locale === "de" ? "de-CH" : locale === "fr" ? "fr-CH" : "en-GB";
  const dayName = (key: string) => new Intl.DateTimeFormat(intl, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));
  const days: [string, Day][] = t ? ([[labels.today, t.today], [labels.tomorrow, t.tomorrow], ...(t.next ? [[dayName(t.next.date), t.next] as [string, Day]] : [])] as [string, Day][]).filter(([, d]) => d.times.length) : [];
  if (!t || !days.length) return null;
  const link = (date: string, time?: string) => `${bookHref}?service=${encodeURIComponent(t.service)}&tag=${date}${time ? `&zeit=${time}` : ""}`;
  return (
    <div className="live-times live-fade" aria-label={labels.title}>
      <p className="live-times-title"><span className="sticky-dot" aria-hidden />{labels.title}</p>
      {days.map(([label, d]) => (
        <div key={d.date} className="live-times-row">
          <span className="live-times-day">{label}</span>
          <span className="live-times-list">
            {d.times.map((x) => (
              <Link key={x} href={link(d.date, x)} className="live-time" prefetch={false}>{x}</Link>
            ))}
            <Link href={link(d.date)} className="live-time live-time-more" prefetch={false}>{labels.more}</Link>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Kurzer Zusatz für den schwebenden Buchungsknopf: «heute 14:20 frei» */
export function LiveSoon({ locale, labels }: { locale: string; labels: { today: string; tomorrow: string; free: string } }) {
  const live = useLive(locale);
  const t = live?.times;
  // Nur heute/morgen hervorheben; später reicht der Knopf allein
  const first = t?.today.times[0] ? [labels.today, t.today.times[0]] : t?.tomorrow.times[0] ? [labels.tomorrow, t.tomorrow.times[0]] : null;
  if (!first) return null;
  const day = labels.free.startsWith("{d}") ? first[0] : first[0].toLowerCase();
  return <small className="sticky-soon live-fade">{labels.free.replace("{d}", day).replace("{t}", first[1])}</small>;
}
