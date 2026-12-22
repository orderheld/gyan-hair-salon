import type { Metadata } from "next";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import type { Locale } from "@/content/types";
import { BookingFlow } from "@/components/site/BookingFlow";
import { getOpeningHours, getServiceBySlug, getServices, localize } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { href } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { getAvailabilityFor } from "@/lib/availability";
import { getAccountProfile } from "@/lib/customers";
import { CUSTOMER_COOKIE, readCustomerCookie } from "@/lib/verify";


// Immer frisch (Buchungsstatus, Auswahl aus der Adresse)
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ service?: string; tag?: string; zeit?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).lang as Locale;
  const d = getDict(locale);
  return pageMetadata({ locale, title: d.booking.metaTitle, description: d.booking.metaDescription, path: (l) => href(l, "booking") });
}

export default async function Booking({ params, searchParams }: Props) {
  const locale = (await params).lang as Locale;
  const { service, tag, zeit } = await searchParams;
  // Direktlink aus «Freie Zeiten heute/morgen»: Tag und Zeit gleich vorwählen
  const wanted = tag && /^\d{4}-\d{2}-\d{2}$/.test(tag) ? { date: tag, time: zeit && /^\d{2}:\d{2}$/.test(zeit) ? zeit : undefined } : undefined;
  const d = getDict(locale);
  const email = readCustomerCookie((await cookies()).get(CUSTOMER_COOKIE)?.value);
  // Alles in einem Schritt laden, die freien Zeiten gleich mit (sonst wartet der Kunde danach nochmals)
  const [services, settings, profile, availability, zanaHours] = await Promise.all([
    getServices(),
    getSettings(),
    email ? getAccountProfile(email) : null,
    getAvailabilityFor(),
    getOpeningHours("zana").catch(() => []),
  ]);
  const availabilityAt = Date.now();
  // Angemeldet: die Angaben des Kontos übernehmen
  const known = email && profile ? { email, ...profile } : undefined;
  let initial = service && /^\d+$/.test(service) ? Number(service) : undefined;
  if (service && !initial) initial = (await getServiceBySlug(service))?.id;
  // Buchbare Tage aus dem Admin-Panel, z. B. «Dienstag bis Samstag»
  const zanaDays = bookableDays(zanaHours.filter((h) => h.isOpen).map((h) => h.weekday), d.common.weekdays, d.booking.team.daysRange, locale);

  return (
    <section className="booking-page">
      <div className="container">
        <div className="booking-intro">
          <p className="eyebrow rise">{d.booking.eyebrow}</p>
          <h1 className="h1 rise" style={{ animationDelay: "80ms" }}>{d.booking.title}</h1>
          <p className="lead rise" style={{ animationDelay: "160ms" }}>{d.booking.lead}</p>
          <p className="account-link rise" style={{ animationDelay: "200ms" }}>
            <Link className="link" href={href(locale, "account")}>{email ? d.account.nav : d.account.hint}</Link>
          </p>
        </div>
        <div className="team-pick" role="group" aria-label={d.booking.team.title}>
          <p className="team-pick-title">{d.booking.team.title}</p>
          {site.team.map((m) => (
            <div key={m.id} className={`team-card${m.bookable ? " is-on" : ""}`} aria-current={m.bookable ? "true" : undefined}>
              {m.id === "zana"
                ? <Image className="team-av" src={site.images.zana} alt="" width={96} height={96} sizes="48px" />
                : <span className="team-av team-av-init" aria-hidden>{m.name[0]}</span>}
              <span className="team-txt">
                <strong>{m.name}</strong>
                <small>{m.id === "zana" ? d.booking.team.zana.replace("{days}", zanaDays).replace(/ · $/, "") : d.booking.team[m.id]}</small>
              </span>
              {m.bookable && <span className="team-chosen">✓ {d.booking.team.chosen}</span>}
            </div>
          ))}
        </div>
        <BookingFlow
          locale={locale}
          t={d.booking}
          common={{
            from: d.common.from,
            back: d.common.back,
            next: d.common.next,
            duration: d.common.duration,
            price: d.common.price,
            weekdays: d.common.weekdays,
            weekdaysShort: d.common.weekdaysShort,
            months: d.common.months,
          }}
          services={services.map((s) => {
            const l = localize(s, locale);
            return { id: s.id, name: l.name, short: l.short, durationMin: s.durationMin, priceChf: s.priceChf, priceFrom: s.priceFrom, category: s.category, popular: s.popular };
          })}
          serviceGroups={d.services.groups}
          popularLabel={d.services.popular}
          initialServiceId={initial}
          wanted={wanted}
          phone={site.phone}
          phoneHref={site.phoneHref}
          owner={site.owner}
          cancelHours={settings.cancelNoticeHours}
          okHref={href(locale, "booking", "ok")}
          privacyHref={href(locale, "privacy")}
          known={known}
          accountHref={`${href(locale, "account")}#angaben`}
          initialAvailability={availability}
          availabilityAt={availabilityAt}
        />
      </div>
    </section>
  );
}

/** Offene Wochentage als Text: zusammenhängend «Dienstag bis Samstag», sonst «Di, Do, Sa» */
function bookableDays(open: number[], names: string[], range: string, locale: Locale): string {
  const order = [1, 2, 3, 4, 5, 6, 0].filter((w) => open.includes(w));
  if (order.length === 0) return "";
  const name = (w: number) => (locale === "fr" ? names[w].toLowerCase() : names[w]);
  const all = [1, 2, 3, 4, 5, 6, 0];
  const start = all.indexOf(order[0]);
  const contiguous = order.every((w, i) => all[start + i] === w);
  if (order.length === 1) return name(order[0]);
  if (contiguous && order.length > 2) return range.replace("{from}", name(order[0])).replace("{to}", name(order[order.length - 1]));
  return order.map(name).join(", ");
}
