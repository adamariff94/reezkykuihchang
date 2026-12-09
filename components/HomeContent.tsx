"use client";
import Image from "next/image";
import Link from "next/link";
import { t } from "@/lib/copy";
import { useOpenDates } from "./useOpenDates";
import { shop } from "@/lib/shop";
import { formatDayShort, formatCutoff } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";
import { ChangMark, HalalStamp, SectionTitle, StepBadge } from "./Brand";

const isDev = process.env.NODE_ENV === "development";

function Placeholder({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 rounded-2xl border-2 border-dashed border-chili/50 bg-white p-4 text-sm text-chili">{children}</div>;
}

export function HomeContent() {
  const dates = useOpenDates();
  const next = dates?.find((d) => !d.soldOut);
  const menu = [...shop.chang, ...shop.duckRice];

  return (
    <main>
      {/* HERO: leaf band */}
      <section className="leaf-bg px-4 pt-6 pb-10 text-cream">
        <div className="mx-auto max-w-3xl">
          <HalalStamp label={shop.halalLabel} />
          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] font-extrabold text-balance sm:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 max-w-xl text-lg text-cream/90">{t.heroSub}</p>

          <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-3xl border-4 border-gold bg-cream sm:aspect-[16/9]">
            <Image src={shop.heroImage} alt="Reezky Kuih Chang bakchang, cut open to show the filling" fill priority className="object-cover" sizes="(min-width:768px) 768px, 100vw" />
          </div>

          {/* Open-order tag */}
          <div className="tag-card -mt-8 relative mx-3 rounded-3xl bg-cream p-5 text-ink shadow-[0_6px_0_#1d4a21]" aria-live="polite">
            {dates === null ? (
              <div className="h-16 animate-pulse rounded-xl bg-leaf/10" />
            ) : next ? (
              <>
                <p className="text-sm font-extrabold tracking-wide text-leaf uppercase">{t.nextOpen}</p>
                <ul className="mt-1 space-y-0.5">
                  {dates.map((d) => (
                    <li key={d.date} className={`font-display text-2xl font-extrabold ${d.soldOut ? "text-ink/40 line-through" : "text-chili"}`}>
                      {formatDayShort(d.date)}
                      {d.soldOut && <span className="ml-2 rounded bg-ink px-2 align-middle text-xs text-white no-underline">{t.soldOut}</span>}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-sm">{t.orderBy}: <b>{formatCutoff(next.cutoffAt)}</b></p>
              </>
            ) : (
              <p>{t.noOpen}</p>
            )}
            <Link href="/order" className="mt-4 flex h-14 items-center justify-center rounded-full bg-chili text-lg font-extrabold text-white shadow-[0_4px_0_#8e1b1b]">
              {t.orderNow}
            </Link>
          </div>
        </div>
      </section>

      {/* MENU */}
      <section className="mx-auto mt-12 max-w-3xl px-4" id="menu">
        <SectionTitle>{t.menuTitle}</SectionTitle>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {menu.map((m) => (
            <article key={m.id} className="flex overflow-hidden rounded-3xl border-2 border-leaf/15 bg-white sm:block">
              <div className="relative aspect-square w-32 shrink-0 bg-cream sm:w-auto">
                <Image src={m.image} alt={m.name} fill className="object-cover" sizes="(min-width:640px) 33vw, 128px" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-2xl leading-tight font-extrabold text-leaf-dark">{m.name}</h3>
                <p className="text-sm">{m.desc}</p>
                <p className="mt-auto pt-2">
                  {m.price === null ? (
                    <span className="text-sm font-bold text-ink/60">{t.comingSoon}</span>
                  ) : (
                    <>
                      <span className="rounded-full border-2 border-gold bg-chili px-3 py-0.5 font-display text-xl font-extrabold text-white">{formatRM(toSen(m.price))}</span>
                      <span className="ml-2 text-sm font-bold text-ink/60">{t.perPiece}</span>
                    </>
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-5 flex gap-4 rounded-3xl border-2 border-gold bg-gold/15 p-4">
          <ChangMark className="h-12 w-12 shrink-0" />
          <div>
            <p className="font-display text-lg font-extrabold text-leaf-dark">{t.addonsTitle}</p>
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

      {/* HOW TO ORDER */}
      <section className="mx-auto mt-14 max-w-3xl px-4">
        <SectionTitle>{t.howTitle}</SectionTitle>
        <ol className="relative mt-5 space-y-3 before:absolute before:top-6 before:bottom-6 before:left-[2.05rem] before:border-l-2 before:border-dashed before:border-gold">
          {t.steps.map((s, i) => (
            <li key={s} className="relative flex items-center gap-4 rounded-2xl bg-white p-3">
              <StepBadge n={i + 1} />
              <span className="font-bold">{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 rounded-3xl border-2 border-leaf/20 bg-white p-4">
          <p className="font-display text-lg font-extrabold text-leaf-dark">{t.deliveryTitle}</p>
          <p>{t.deliveryText(shop.delivery.startTime)}</p>
        </div>
      </section>

      {/* GALLERY: real photos, swipe sideways */}
      <section className="mt-14" aria-label={t.galleryTitle}>
        <div className="mx-auto max-w-3xl px-4">
          <SectionTitle>{t.galleryTitle}</SectionTitle>
        </div>
        <div className="mx-auto mt-5 flex max-w-3xl snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {shop.gallery.map((g) => (
            <figure key={g.src} className="w-[72%] shrink-0 snap-start sm:w-[38%]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border-4 border-white bg-leaf/10 shadow-[0_4px_0_#e9dcc0]">
                <Image src={g.src} alt={g.caption} fill className="object-cover" sizes="(min-width:640px) 300px, 72vw" />
              </div>
              <figcaption className="mt-2 font-display text-lg font-extrabold text-leaf-dark">{g.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* EVENTS: leaf band */}
      <section className="leaf-bg mt-14 px-4 py-10 text-cream">
        <div className="mx-auto max-w-3xl">
          <SectionTitle light>{t.eventsTitle}</SectionTitle>
          <p className="mt-3 text-lg">{t.eventsText}</p>
          <a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener" className="mt-5 flex h-14 items-center justify-center rounded-full bg-gold font-extrabold text-ink shadow-[0_4px_0_#a67a12]">
            {t.eventsCta}
          </a>
        </div>
      </section>

      {/* STORY: hidden on the live site until the text is filled in */}
      {(shop.story || isDev) && (
        <section className="mx-auto mt-14 max-w-3xl px-4">
          <SectionTitle>{t.storyTitle}</SectionTitle>
          {shop.story ? <p className="mt-4 text-lg whitespace-pre-line">{shop.story}</p> : <Placeholder>TODO: family story goes in lib/shop.ts → story. Hidden on the live site until filled.</Placeholder>}
        </section>
      )}

      {/* REVIEWS: real ones only; hidden on the live site while empty */}
      {(shop.reviews.length > 0 || isDev) && (
        <section className="mx-auto mt-14 max-w-3xl px-4">
          <SectionTitle>{t.reviewsTitle}</SectionTitle>
          {shop.reviews.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {shop.reviews.map((r) => (
                <blockquote key={r.name} className="rounded-3xl border-2 border-gold/60 bg-white p-4">
                  <p>“{r.quote}”</p>
                  <footer className="mt-2 text-sm font-bold text-leaf">{r.name}</footer>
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
