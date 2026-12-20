"use client";
import Image from "next/image";
import Link from "next/link";
import { t } from "@/lib/copy";
import { useOpenDates } from "./useOpenDates";
import { shop, type MenuItem } from "@/lib/shop";
import { CustomOrderButton } from "./CustomOrder";
import { CustomDateNote } from "./CustomDateNote";
import { formatCutoff, formatDayGroup, groupConsecutive } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";
import { HalalStamp, RiseWords, SectionTitle, StepBadge, Steam } from "./Brand";
import { TiltCard } from "./Fx";
import { Gallery } from "./Gallery";
import { BintuluBanner } from "./BintuluBanner";
import { closesIn } from "@/lib/calendar";
import { useEffect, useState } from "react";

const isDev = process.env.NODE_ENV === "development";
const wrap = "mx-auto max-w-5xl px-4";
const TAG_GROUPS = 5; // date pairs listed on the homepage tag; the rest are on the order page

function Placeholder({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 rounded-2xl border-2 border-dashed border-chili/50 bg-white p-4 text-sm text-chili">{children}</div>;
}

/** The "order tag" with open dates. Reserves its height while dates load, so nothing jumps. */
function OpenOrderTag({ show = TAG_GROUPS }: { show?: number }) {
  const dates = useOpenDates();
  const next = dates?.find((d) => !d.soldOut);
  const groups = dates ? groupConsecutive(dates) : [];
  const more = groups.slice(show).reduce((n, g) => n + g.length, 0);
  return (
    <div className="tag-card relative rounded-3xl border-2 border-gold/60 bg-white p-5 text-ink shadow-[0_6px_0_#d9a23a]" aria-live="polite">
      {dates === null ? (
        <div className="animate-pulse space-y-2" style={{ minHeight: 34 + show * 34 + 24 }}>
          <div className="h-4 w-40 rounded bg-maroon/10" />
          {Array.from({ length: show }, (_, i) => <div key={i} className="h-7 w-56 rounded bg-maroon/10" />)}
        </div>
      ) : next ? (
        <>
          <p className="text-sm font-extrabold tracking-wide text-maroon uppercase">{t.nextOpen}</p>
          <ul className="mt-1 space-y-0.5">
            {groups.slice(0, show).map((g) => {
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
          <Countdown cutoff={next.cutoffAt} />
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

/** Real countdown to the next 5pm cutoff (ticks every 20s). Not shown once it has passed. */
function Countdown({ cutoff }: { cutoff: Date }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(id);
  }, []);
  const left = closesIn(cutoff, now);
  if (!left) return null;
  return (
    <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-maroon-dark px-3 py-1 text-sm font-bold whitespace-nowrap text-cream">
      <span className="tick-dot h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
      {t.closesIn(left)}
    </p>
  );
}

export function HomeContent() {
  // Beef and Chicken cards list their 4 fillings with prices; custom-order cards follow
  const groups = shop.changGroups.map((g) => {
    const options = shop.chang.filter((c) => c.group === g.id);
    return { ...g, price: Math.min(...options.map((o) => o.price)), options } as MenuItem & { options?: typeof options };
  });
  const card = (m: MenuItem & { options?: typeof shop.chang }, i: number) => {
              const soon = m.price === null;
              const logoPic = m.image === shop.logoMain || m.image === shop.logoBadge;
              return (
                <div key={m.id} data-reveal style={{ "--d": `${(i % 4) * 90}ms` } as React.CSSProperties} className="flex">
                <TiltCard className="lift flex w-full overflow-hidden rounded-3xl border-2 border-gold/30 bg-white sm:flex-col">
                  <div className={`relative aspect-square w-32 shrink-0 sm:w-auto ${logoPic ? "bg-champagne" : "bg-white"}`}>
                    <Image src={m.image} alt={soon ? `${m.name}, custom order` : m.name} fill className={`lift-img reveal-zoom ${logoPic ? "object-contain p-4" : "object-cover"}`} sizes="(min-width:1024px) 240px, (min-width:640px) 50vw, 128px" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-2xl leading-tight font-extrabold text-maroon-dark">{m.name}</h3>
                    <p className="text-sm">{m.desc}</p>
                    {m.options && (
                      <ul className="mt-2 space-y-0.5 text-sm">
                        {m.options.map((o) => (
                          <li key={o.id} className="flex justify-between gap-2 border-b border-dashed border-gold/40 pb-0.5 last:border-0">
                            <span>{o.option}</span>
                            <b className="shrink-0 tabular-nums text-chili">{formatRM(toSen(o.price))}</b>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto pt-2">
                      {soon ? (
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-gold/20 px-3 py-0.5 text-sm font-extrabold tracking-wide whitespace-nowrap text-maroon uppercase">{t.comingSoon}</span>
                          {m.customPrice && <span className="text-sm font-bold text-ink/75">{formatRM(toSen(m.customPrice))} {t.perPiece}</span>}
  <CustomOrderButton item={m.name} unitPrice={m.customPrice} />
                        </span>
                      ) : (
                        <>
                          {m.options && <span className="mr-1.5 text-sm font-bold text-ink/75">from</span>}
                          <span className="rounded-full border-2 border-gold bg-chili px-3 py-0.5 font-display text-xl font-extrabold text-white">{formatRM(toSen(m.price!))}</span>
                          {!m.options && <span className="ml-2 text-sm font-bold text-ink/75">{t.perPiece}</span>}
                        </>
                      )}
                    </div>
                  </div>
                </TiltCard>
                </div>
              );
  };

  return (
    <main>
      {/* Bintulu open order: shows only until its cut-off (lib/shop.ts → bintulu) */}
      <BintuluBanner />
      {/* HERO: one column on phones; logo, text + order tag left, photo right on desktop */}
      <section className="champagne-bg px-4 pt-6 pb-10 text-ink md:py-10">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-10">
          <div className="md:order-2">
            <div className="relative aspect-square overflow-hidden rounded-3xl border-4 border-gold bg-cream shadow-[0_10px_30px_-12px_rgba(92,23,23,.45)]">
              {/* Photo is a little taller than its frame so it can drift slowly while scrolling (parallax) */}
              <div data-parallax="-8" className="absolute inset-x-0 -top-[4%] -bottom-[12%]">
                <Image src={shop.heroImage} alt="Reezky Kuih Chang bakchang tied in a bunch, with one cut open to show the filling" fill priority className="anim-breathe object-cover" sizes="(min-width:768px) 520px, 100vw" />
              </div>
              <Steam className="absolute bottom-[27%] left-[30%] h-[42%] w-[28%]" />
            </div>
          </div>
          <div className="-order-1 md:order-1">
            <Image src={shop.logoMain} alt="Reezky Kuih Chang logo" width={1000} height={782} loading="eager" sizes="(min-width:768px) 224px, (min-width:640px) 192px, 128px" className="anim-sway h-auto w-32 sm:w-48 md:w-28 lg:w-32 md:[@media(max-height:820px)]:hidden" />
            <HalalStamp label={shop.halalLabel} className="anim-rise mt-4 [--d:250ms]" />
            <RiseWords text={t.heroTitle} delayMs={400} className="mt-4 font-display text-[2.4rem] leading-[1.05] font-extrabold text-balance text-maroon-dark sm:text-5xl lg:text-[3.4rem] lg:whitespace-nowrap" />
            <p className="anim-rise mt-3 max-w-xl text-lg text-ink/85 [--d:550ms]">{t.heroSub}</p>
            <div className="anim-rise mt-6 hidden [--d:700ms] md:block">
              {/* Laptops: 3 date pairs, so "Order now" stays on the first screen */}
              <OpenOrderTag show={3} />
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
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(card)}
        </div>
        <div data-reveal="zoom" className="mt-5 flex flex-col items-center gap-4 rounded-3xl border-2 border-gold bg-white p-4 sm:flex-row sm:items-center">
          <Image src={shop.logoMain} alt="" width={1000} height={782} sizes="160px" className="anim-float h-auto w-40 shrink-0" />
          <div className="text-center sm:text-left">
            <p className="font-display text-lg font-extrabold text-maroon-dark">{t.mixTitle}</p>
            <p>{t.mixNote}</p>
            <p className="mt-1 text-sm font-bold">{t.minNote(shop.minChang)}</p>
          </div>
        </div>
        {/* Custom orders: separate from the pre-order menu, ordered through their own WhatsApp sheet */}
        <div data-reveal className="mt-10">
          <h3 className="font-display text-2xl leading-tight font-extrabold text-maroon-dark">{t.customTitle}</h3>
          <p className="mt-1">{t.customSub(shop.customOrders.minQty)}</p>
        </div>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {shop.duckRice.map(card)}
        </div>
        <div data-reveal>
          <CustomDateNote className="mt-5" />
        </div>
      </section>

      {/* HOW TO ORDER + DELIVERY side by side on desktop */}
      <div className={`${wrap} mt-14 grid gap-12 md:grid-cols-2`}>
        <section>
          <SectionTitle>{t.howTitle}</SectionTitle>
          <ol data-steps className="relative mt-5 space-y-3 before:absolute before:top-6 before:bottom-6 before:left-[2.05rem] before:border-l-2 before:border-dashed before:border-gold">
            {/* Solid gold line that fills down the dashes as you scroll (GSAP) */}
            <span data-steps-fill aria-hidden="true" className="steps-fill absolute top-6 bottom-6 left-[calc(2.05rem-1px)] w-1 origin-top rounded-full bg-gold" />
            {t.steps.map((s, i) => (
              <li key={s} data-reveal style={{ "--d": `${i * 110}ms` } as React.CSSProperties} className="step-item group relative flex items-center gap-4 rounded-2xl bg-white p-3">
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
          <p className="mt-4 text-sm font-bold">{t.noPickup}</p>
          <p className="text-sm">{t.outsideNote}</p>
        </section>
      </div>

      {/* GIFTS: festive photos, then enquiries, socials and the DuitNow QR */}
      <section id="gifts" className="champagne-bg mt-14 scroll-mt-20 px-4 py-10 md:py-14">
        <div className="mx-auto max-w-5xl">
          <SectionTitle>{t.galleryTitle}</SectionTitle>
          <p className="mt-3 max-w-2xl text-lg">{t.galleryText}</p>
        </div>
        {/* One photo: shown large. Add more in lib/shop.ts and it becomes a swipe gallery */}
        <Gallery photos={shop.gallery} />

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
