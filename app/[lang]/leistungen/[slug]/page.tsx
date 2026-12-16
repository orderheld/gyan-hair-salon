import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { site } from "@/content/site";
import type { Locale } from "@/content/types";
import { relatedPosts } from "@/content/blog";
import { Markdown } from "@/components/Markdown";
import { PostCard } from "@/components/site/PostCard";
import { Breadcrumbs, CtaBand, JsonLd, ServiceRows } from "@/components/site/Blocks";
import { getServiceBySlug, getServices, localize } from "@/lib/data";
import { formatChf, formatDuration } from "@/lib/format";
import { fill, getDict } from "@/lib/i18n";
import { href } from "@/lib/i18n/config";
import { servicePath } from "@/lib/i18n/paths";
import { absolute, clampDescription, pageMetadata } from "@/lib/seo";


export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = lang as Locale;
  const s = await getServiceBySlug(decodeURIComponent(slug));
  if (!s || !s.active) return {};
  const l = localize(s, locale);
  const d = getDict(locale);
  const short = /[.!?]$/.test(l.short.trim()) ? l.short.trim() : `${l.short.trim()}.`;
  const price = `${s.priceFrom ? `${d.common.from} ` : ""}${formatChf(s.priceChf)}`;
  const vars = { short, price, duration: formatDuration(s.durationMin, locale).replace(/\.$/, ""), street: site.address.street };
  // Lange Leistungstexte: ohne den Satz zum Salon, damit Google nichts abschneidet
  const full = fill(d.meta.serviceDesc, vars);
  const base = full.length <= 160 ? full : `${short} ${price} · ${vars.duration}. ${site.name}, ${site.address.street}, Biel/Bienne.`;
  // Aufruf zum Buchen und Zahlungsarten anhängen, solange es in die rund 160 Zeichen passt
  const description = clampDescription([d.meta.serviceCta, d.meta.servicePay].reduce((t, extra) => (`${t} ${extra}`.length <= 160 ? `${t} ${extra}` : t), base));
  return pageMetadata({ locale, title: fill(d.meta.serviceTitle, { name: l.name, price }), description, path: (x) => servicePath(x, s), image: s.image || undefined });
}

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  const locale = lang as Locale;
  const d = getDict(locale);
  const s = await getServiceBySlug(decodeURIComponent(slug), true);
  if (!s) notFound();
  // Pausierte Leistung: vorübergehend zur Übersicht statt 404 (alte Links, Google)
  if (!s.active) redirect(href(locale, "services"));
  const l = localize(s, locale);
  if (l.slug !== decodeURIComponent(slug)) permanentRedirect(servicePath(locale, s));
  const others = (await getServices()).filter((x) => x.id !== s.id).slice(0, 4).map((x) => localize(x, locale));
  const bookHref = `${href(locale, "booking")}?service=${s.id}`;
  const reading = relatedPosts({ service: s.slug.de });

  return (
    <>
      <section className="svc-hero">
        <div className="svc-hero-media">
          <div className="parallax-img" data-parallax="0.12">
            <Image src={site.images.large[s.image] ?? (s.image || site.images.hero)} alt={`${l.name} · GYAN Hair Salon Biel`} fill preload fetchPriority="high" sizes="100vw" />
          </div>
          <div className="hero-shade" />
        </div>
        <div className="container svc-hero-inner">
          <Breadcrumbs
            items={[
              { label: d.nav.home, href: href(locale, "home") },
              { label: d.nav.services, href: href(locale, "services") },
              { label: l.name, href: servicePath(locale, s) },
            ]}
          />
          <h1 className="h-display rise">{l.name}</h1>
          <p className="lead rise" style={{ animationDelay: "100ms" }}>{l.short}</p>
          <div className="chips rise" style={{ animationDelay: "180ms" }}>
            <span>{d.common.duration}: {formatDuration(s.durationMin, locale)}</span>
            <span>{d.common.price}: {s.priceFrom ? `${d.common.from} ` : ""}{formatChf(s.priceChf)}</span>
            {s.walkinPriceChf != null && <span>{d.services.walkin}: {formatChf(s.walkinPriceChf)}</span>}
          </div>
          <div className="btn-row rise" style={{ animationDelay: "240ms" }}>
            <Link className="btn btn-dark" href={bookHref}>{d.services.detailCta}</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container article-grid">
          <Markdown text={l.long} locale={locale} className="prose prose-lg" />
          <aside className="article-aside">
            <div className="aside-card">
              <p className="eyebrow">{d.services.includes}</p>
              <p className="aside-title">{l.name}</p>
              <dl>
                <div><dt>{d.common.duration}</dt><dd>{formatDuration(s.durationMin, locale)}</dd></div>
                <div><dt>{d.services.withAppt}</dt><dd>{s.priceFrom ? `${d.common.from} ` : ""}{formatChf(s.priceChf)}</dd></div>
                {s.walkinPriceChf != null && <div><dt>{d.services.walkin}</dt><dd>{formatChf(s.walkinPriceChf)}</dd></div>}
              </dl>
              <Link className="btn btn-dark btn-block" href={bookHref}>{d.common.book}</Link>
              <a className="btn btn-light btn-block" href={site.phoneHref}>{site.phone}</a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <h2 className="h2" data-reveal>{d.services.related}</h2>
          <ServiceRows services={others} locale={locale} d={d} />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head-row">
            <h2 className="h2" data-reveal>{d.blog.fromJournal}</h2>
            <Link className="arrow-link" href={href(locale, "blog")}>{d.nav.blog} →</Link>
          </div>
          <div className="post-grid">
            {reading.map((p, i) => (
              <PostCard key={p.key} post={p} locale={locale} d={d} delay={i * 80} />
            ))}
          </div>
        </div>
      </section>
      <CtaBand locale={locale} d={d} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: l.name,
          description: l.short,
          serviceType: l.name,
          image: absolute(s.image || site.images.hero),
          url: absolute(servicePath(locale, s)),
          areaServed: { "@type": "City", name: "Biel/Bienne" },
          provider: { "@id": `${site.url}/#salon` },
          offers: {
            "@type": "Offer",
            ...(s.priceFrom ? { priceSpecification: { "@type": "PriceSpecification", minPrice: s.priceChf, priceCurrency: "CHF" } } : { price: s.priceChf }),
            priceCurrency: "CHF",
            availability: "https://schema.org/InStock",
            url: absolute(bookHref),
          },
        }}
      />
    </>
  );
}
