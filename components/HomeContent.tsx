"use client";
import Image from "next/image";
import Link from "next/link";
import { t } from "@/lib/copy";
import { useOpenDates } from "./useOpenDates";
import { shop, type MenuItem } from "@/lib/shop";
import { CustomOrderButton } from "./CustomOrder";
import { formatCutoff, formatDayGroup, groupConsecutive } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";
import { HalalStamp, SectionTitle, StepBadge } from "./Brand";

const isDev = process.env.NODE_ENV === "development";
const wrap = "mx-auto max-w-5xl px-4";
const TAG_GROUPS = 5; // date pairs listed on the homepage tag; the rest are on the order page

function Placeholder({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 rounded-2xl border-2 border-dashed border-chili/50 bg-white p-4 text-sm text-chili">{children}</div>;
}

/** The "order tag" with open dates. Reserves its height while dates load, so nothing jumps. */
function OpenOrderTag() {
  const dates = useOpenDates();
  const next = dates?.find((d) => !d.soldOut);
  const groups = dates ? groupConsecutive(dates) : [];
  const more = groups.slice(TAG_GROUPS).reduce((n, g) => n + g.length, 0);
  return (
    <div className="tag-card relative rounded-3xl border-2 border-gold/60 bg-white p-5 text-ink shadow-[0_6px_0_#d9a23a]" aria-live="polite">
      {dates === null ? (
        <div className="animate-pulse space-y-2" style={{ minHeight: 34 + TAG_GROUPS * 34 + 24 }}>
          <div className="h-4 w-40 rounded bg-maroon/10" />
          {Array.from({ length: TAG_GROUPS }, (_, i) => <div key={i} className="h-7 w-56 rounded bg-maroon/10" />)}
        </div>
      ) : next ? (
        <>
          <p className="text-sm font-extrabold tracking-wide text-maroon uppercase">{t.nextOpen}</p>
          <ul className="mt-1 space-y-0.5">
            {groups.slice(0, TAG_GROUPS).map((g) => {
              const allSold = g.every((d) => d.soldOut);
              return (
                <li key={g[0].date} className={`font-display text-2xl font-extrabold ${allSold ? "text-ink/50 line-through" : "text-chili"}`}>
                  {formatDayGroup(g.map((d) => d.date))}
                  {allSold && <span className="ml-2 rounded bg-ink px-2 align-middle text-xs text-white no-underline">{t.soldOut}</span>}
                </li>
              );
            })}
          </ul>
          {more > 0 && <p className="text-sm font-bold text-maroon">{t.moreDates(more)}</p>}
          <p className="mt-1 text-sm">{t.orderBy}: <b>{formatCutoff(next.cutoffAt)}</b></p>
          <p className="text-sm text-ink/75">{t.cutoffRule}</p>
        </>
      ) : (
        <p>{t.noOpen}</p>
      )}
      <Link href="/order" className="press btn-shine mt-4 flex h-14 items-center justify-center rounded-full bg-chili text-lg font-extrabold text-white shadow-[0_4px_0_#7a1a14]">
        {t.orderNow}
      </Link>
    </div>
  );
}

export function HomeContent() {
  const menu: MenuItem[] = [...shop.chang, ...shop.duckRice];

  return (
    <main>
      {/* HERO: one column on phones; logo, text + order tag left, photo right on desktop */}
      <section className="champagne-bg px-4 pt-6 pb-10 text-ink md:py-14">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-10">
          <div className="md:order-2">
            <div className="relative aspect-square overflow-hidden rounded-3xl border-4 border-gold bg-cream shadow-[0_10px_30px_-12px_rgba(92,23,23,.45)]">
              <Image src={shop.heroImage} alt="Reezky Kuih Chang bakchang tied in a bunch, with one cut open to show the filling" fill priority className="anim-breathe object-cover" sizes="(min-width:768px) 520px, 100vw" />
            </div>
          </div>
          <div className="-order-1 md:order-1">
            <Image src={shop.logoMain} alt="Reezky Kuih Chang logo" width={1000} height={782} loading="eager" sizes="(min-width:768px) 224px, (min-width:640px) 192px, 128px" className="anim-sway h-auto w-32 sm:w-48 md:w-56" />
            <HalalStamp label={shop.halalLabel} className="anim-rise mt-4 [--d:250ms]" />
            <h1 className="anim-rise mt-4 [--d:400ms] font-display text-[2.4rem] leading-[1.05] font-extrabold text-balance text-maroon-dark sm:text-5xl lg:text-6xl">{t.heroTitle}</h1>
            <p className="anim-rise mt-3 max-w-xl text-lg text-ink/85 [--d:550ms]">{t.heroSub}</p>
            <div className="anim-rise mt-6 hidden [--d:700ms] md:block">
              <OpenOrderTag />
            </div>
          </div>
          {/* Phone: the tag overlaps the bottom of the photo */}
          <div className="anim-rise relative -mt-14 mx-3 [--d:650ms] md:hidden">
            <OpenOrderTag />
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      {(shop.story || isDev) && (
        <section id="story" className={`${wrap} mt-12 scroll-mt-24`}>
          <SectionTitle>{t.storyTitle}</SectionTitle>
          {shop.story ? (
            <div data-reveal className="mt-4 max-w-3xl space-y-3 border-l-4 border-gold/70 pl-4 text-lg leading-relaxed">
              {shop.story.split(/\n\s*\n/).map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            </div>
          ) : (
            <Placeholder>TODO: family story goes in lib/shop.ts → story. Hidden on the live site until filled.</Placeholder>
          )}
        </section>
      )}

      {/* MENU */}
      <section className={`${wrap} mt-14 scroll-mt-24`} id="menu">
        <SectionTitle>{t.menuTitle}</SectionTitle>
        <p data-reveal className="mt-3 inline-flex items-center gap-2 rounded-2xl border-2 border-gold/40 bg-white px-4 py-1.5 text-sm font-bold text-maroon-dark">
          <span className="h-3 w-3 rounded-full bg-[#a8814f]" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-[#3fbf3f]" aria-hidden="true" />
          {t.stringNote}
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {menu.map((m, i) => {
            const soon = m.price === null;
            const logoPic = m.image === shop.logoMain || m.image === shop.logoBadge;
            return (
              <article key={m.id} data-reveal style={{ "--d": `${(i % 4) * 90}ms` } as React.CSSProperties} className="lift flex overflow-hidden rounded-3xl border-2 border-gold/30 bg-white sm:flex-col">
                <div className={`relative aspect-square w-32 shrink-0 sm:w-auto ${logoPic ? "bg-champagne" : "bg-white"}`}>
                  <Image src={m.image} alt={soon ? `${m.name}, custom order` : m.name} fill className={`lift-img ${logoPic ? "object-contain p-4" : "object-cover"}`} sizes="(min-width:1024px) 240px, (min-width:640px) 50vw, 128px" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-2xl leading-tight font-extrabold text-maroon-dark">{m.name}</h3>
                  <p className="text-sm">{m.desc}</p>
                  <div className="mt-auto pt-2">
                    {soon ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-gold/20 px-3 py-0.5 text-sm font-extrabold tracking-wide whitespace-nowrap text-maroon uppercase">{t.comingSoon}</span>
                        {m.customPrice && <span className="text-sm font-bold text-ink/75">{formatRM(toSen(m.customPrice))} {t.perPiece}</span>}
<CustomOrderButton item={m.name} unitPrice={m.customPrice} />
                      </span>
                    ) : (
                      <>
                        <span className="rounded-full border-2 border-gold bg-chili px-3 py-0.5 font-display text-xl font-extrabold text-white">{formatRM(toSen(m.price!))}</span>
                        <span className="ml-2 text-sm font-bold text-ink/75">{t.perPiece}</span>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div data-reveal="zoom" className="mt-5 flex flex-col items-center gap-4 rounded-3xl border-2 border-gold bg-white p-4 sm:flex-row sm:items-center">
          <Image src={shop.logoMain} alt="" width={1000} height={782} sizes="160px" className="anim-float h-auto w-40 shrink-0" />
          <div className="text-center sm:text-left">
            <p className="font-display text-lg font-extrabold text-maroon-dark">{t.addonsTitle}</p>
            <ul>
              {shop.addons.map((a) => (
                <li key={a.id}>
                  {a.name}: <b className="text-chili">{a.price === null ? t.comingSoon : `+${formatRM(toSen(a.price))}`}</b>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-sm font-bold">{t.minNote(shop.minChang)}</p>
          </div>
        </div>
      </section>

      {/* HOW TO ORDER + DELIVERY side by side on desktop */}
      <div className={`${wrap} mt-14 grid gap-12 md:grid-cols-2`}>
        <section>
          <SectionTitle>{t.howTitle}</SectionTitle>
          <ol className="relative mt-5 space-y-3 before:absolute before:top-6 before:bottom-6 before:left-[2.05rem] before:border-l-2 before:border-dashed before:border-gold">
            {t.steps.map((s, i) => (
              <li key={s} data-reveal style={{ "--d": `${i * 110}ms` } as React.CSSProperties} className="group relative flex items-center gap-4 rounded-2xl bg-white p-3">
                <StepBadge n={i + 1} />
                <span className="font-bold">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="delivery" className="scroll-mt-24">
          <SectionTitle>{t.deliveryTitle}</SectionTitle>
          <div className="mt-4 space-y-2">{t.deliveryText.map((p) => <p key={p}>{p}</p>)}</div>
          <p className="mt-5 text-xs font-extrabold tracking-wide text-maroon uppercase">{t.ratesTitle}</p>
          <ul data-reveal className="mt-3 divide-y divide-maroon/10 rounded-2xl border-2 border-gold/30 bg-white">
            {shop.delivery.areas.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="font-bold">{a.name}</span>
                <span className={`shrink-0 font-display text-lg font-extrabold ${a.fee === null ? "text-sm text-ink/75" : "text-chili"}`}>
                  {a.fee === null ? t.feeTbcShort : t.feeEstimate(formatRM(toSen(a.fee)))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-2xl bg-gold/20 p-3 text-sm font-bold">{t.feeNotAdded}</p>
          <p className="mt-2 text-sm font-bold">{t.noPickup}</p>
          <p className="text-sm">{t.outsideNote}</p>
        </section>
      </div>

      {/* GIFTS: festive photos, then enquiries, socials and the DuitNow QR */}
      <section id="gifts" className="champagne-bg mt-14 scroll-mt-20 px-4 py-10 md:py-14">
        <div className="mx-auto max-w-5xl">
          <SectionTitle>{t.galleryTitle}</SectionTitle>
          <p className="mt-3 max-w-2xl text-lg">{t.galleryText}</p>
        </div>
        {/* One photo: full width (capped on desktop). More photos: swipe on phones, grid on desktop */}
        <div className={shop.gallery.length === 1 ? "mx-auto mt-5 max-w-2xl" : "mx-auto mt-5 flex max-w-5xl snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible"}>
          {shop.gallery.map((g) => (
            <figure key={g.src} data-reveal="zoom" className={shop.gallery.length === 1 ? "" : "w-[85%] shrink-0 snap-start md:w-auto"}>
              <div className="lift relative aspect-[3/2] overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_4px_0_#d9c193]">
                <Image src={g.src} alt={g.caption} fill className="lift-img object-cover" sizes={shop.gallery.length === 1 ? "(min-width:704px) 672px, 100vw" : "(min-width:768px) 330px, 85vw"} />
              </div>
              <figcaption className="mt-2 font-display text-lg leading-snug font-extrabold text-maroon-dark italic">“{g.caption}”</figcaption>
            </figure>
          ))}
        </div>

        <div data-reveal className="mx-auto mt-10 grid max-w-5xl items-center gap-6 rounded-3xl border-2 border-gold bg-white p-5 md:grid-cols-[1.3fr_1fr] md:p-8">
          <div>
            <p className="font-display text-2xl leading-tight font-extrabold text-maroon-dark">{t.enquiryTitle}</p>
            <a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener" className="press mt-4 flex min-h-14 items-center justify-center rounded-full bg-[#117a41] px-6 py-2 text-center leading-tight font-extrabold text-white shadow-[0_4px_0_#0b5a2f] md:inline-flex">
              <span>{t.enquiryCta} <span className="whitespace-nowrap">{shop.whatsappDisplay}</span></span>
            </a>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-maroon px-4 py-1.5 leading-tight font-bold text-maroon">
                <span aria-hidden="true">◎</span> Instagram: {shop.name}
              </a>
              <a href={shop.facebook} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-maroon px-4 py-1.5 leading-tight font-bold text-maroon">
                <span aria-hidden="true">f</span> Facebook: {shop.facebookName}
              </a>
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs font-extrabold tracking-wide text-maroon uppercase">{t.qrTitle}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain img so long-press "save image" works on phones */}
            <img src={shop.qrImage} alt="DuitNow QR for Reezky Kuih Chang" width={681} height={684} loading="lazy" className="mx-auto mt-2 h-auto w-full max-w-[240px] rounded-2xl border-4 border-[#ED2C67] bg-white" />
            <p className="mt-2 text-xs font-bold tracking-wide text-ink/70 uppercase">Pay to</p>
            <p className="font-extrabold text-maroon-dark">{shop.qrName}</p>
          </div>
        </div>
      </section>

      {/* GATHERINGS & EVENTS: logo, photos shown in full, custom-order line + WhatsApp */}
      <section id="events" className={`${wrap} my-14 scroll-mt-24`}>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>{t.eventsTitle}</SectionTitle>
          <Image src={shop.logoMain} alt="" width={1000} height={782} sizes="176px" className="anim-float h-auto w-36 sm:w-44" />
        </div>
        {/* One photo under another, full width (capped on big screens so posters stay readable, not huge) */}
        <div className="mx-auto mt-5 flex max-w-2xl flex-col gap-4">
          {shop.events.map((e) => (
            <div key={e.src} data-reveal className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_4px_0_#e7d2a8]">
              <Image src={e.src} alt={e.alt} width={e.w} height={e.h} sizes="(min-width:704px) 672px, 100vw" className="h-auto w-full" />
            </div>
          ))}
        </div>
        <div data-reveal className="mt-4 flex flex-col items-center gap-4 rounded-3xl border-2 border-gold bg-white p-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="font-display text-xl leading-snug font-extrabold text-maroon-dark">{t.eventsText}</p>
          <a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener" className="press flex h-14 shrink-0 items-center justify-center rounded-full bg-[#117a41] px-6 font-extrabold text-white shadow-[0_4px_0_#0b5a2f]">
            {t.enquiryCta}
          </a>
        </div>
      </section>

      {/* REVIEWS: real ones only; hidden on the live site while empty */}
      {(shop.reviews.length > 0 || isDev) && (
        <section className={`${wrap} my-14`}>
          <SectionTitle>{t.reviewsTitle}</SectionTitle>
          {shop.reviews.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {shop.reviews.map((r) => (
                <blockquote key={r.name} className="rounded-3xl border-2 border-gold/60 bg-white p-4">
                  <p>“{r.quote}”</p>
                  <footer className="mt-2 text-sm font-bold text-maroon">{r.name}</footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <Placeholder>TODO: paste REAL customer feedback in lib/shop.ts → reviews. Hidden on the live site until filled.</Placeholder>
          )}
        </section>
      )}
    </main>
  );
}
