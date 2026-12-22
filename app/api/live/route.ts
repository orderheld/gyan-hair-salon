import { NextResponse } from "next/server";
import { after } from "next/server";
import { getSalonHours, getServices } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { runEmailJobsThrottled } from "@/lib/jobs";
import { freeTimesSoon, nextFreeSlot, openState } from "@/lib/live";
import { formatShortDate, formatTime } from "@/lib/time";

export const dynamic = "force-dynamic";

/**
 * Live-Angaben für die Startseite: «Jetzt offen» und der nächste freie Termin.
 * Die Seiten selbst sind zwischengespeichert (schnell), diese Angaben kommen frisch nach.
 */
export async function GET(request: Request) {
  const l = new URL(request.url).searchParams.get("l") ?? "de";
  const locale = isLocale(l) ? l : "de";
  const d = getDict(locale);
  const live = d.home.live;
  const [services, hours] = await Promise.all([getServices(), getSalonHours()]);
  const now = new Date();
  const open = openState(hours, now);
  const status =
    open.kind === "open" ? live.open.replace("{t}", open.until)
    : open.kind === "later" ? live.later.replace("{t}", open.from)
    : open.kind === "closed" ? live.closed.replace("{d}", locale === "fr" ? d.common.weekdays[open.weekday].toLowerCase() : d.common.weekdays[open.weekday]).replace("{t}", open.from)
    : null;
  const shortest = Math.min(...services.map((s) => s.durationMin).filter((n) => n > 0), 30);
  // Freie Zeiten heute und morgen für den Herren Haarschnitt (häufigste Buchung), als Direktlinks in die Buchung
  const cut = services.filter((s) => s.category === "cut" && s.durationMin > 0).sort((a, b) => a.sort - b.sort)[0];
  const [slot, soon] = await Promise.all([nextFreeSlot(shortest, now), cut ? freeTimesSoon(cut.durationMin, now) : null]);
  const slotText = !slot
    ? live.none
    : `${slot.dayOffset === 0 ? live.today : slot.dayOffset === 1 ? live.tomorrow : formatShortDate(slot.date, locale)}, ${formatTime(slot.date, locale)}`;
  // Ersatz, falls cron-job.org einmal ausfällt: Erinnerungs- und Feedback-Mails nachholen
  after(runEmailJobsThrottled);
  // Kurz im Vercel-CDN zwischenspeichern: viele Seitenaufrufe, aber nur alle 30 Sekunden eine Datenbankabfrage
  const times = soon && cut ? { ...soon, service: cut.slug[locale] } : null;
  return NextResponse.json({ status, isOpen: open.kind === "open", slot: slotText, times }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60" } });
}
