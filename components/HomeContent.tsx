"use client";
import Image from "next/image";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { useOpenDates } from "./useOpenDates";
import { shop } from "@/lib/shop";
import { formatDay, formatCutoff } from "@/lib/dates";
import { formatRM, toSen } from "@/lib/money";

const isDev = process.env.NODE_ENV === "development";

function Placeholder({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border-2 border-dashed border-chili/50 bg-white p-4 text-sm text-chili">{children}</div>;
}

export function HomeContent() {
  const { lang, t } = useLang();
  const dates = useOpenDates();
  const next = dates?.find((d) => !d.soldOut);
  const menu = [...shop.chang, ...shop.duckRice];

  return (
    <main>
      {/* HERO */}
      <section className="mx-auto max-w-3xl px-4 pt-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-leaf/10 sm:aspect-[16/9]">
          {/* TODO: real hero photo → /public/images/hero.jpg */}
          <Image src="/images/hero-placeholder.svg" alt="Bakchang Reezky Kuih Chang" fill priority className="object-cover" />
        </div>
        <span className="mt-4 inline-block rounded-full bg-leaf px-3 py-1 text-sm font-bold text-white">{shop.halalLabel[lang]}</span>
        <h1 className="mt-3 font-display text-4xl leading-tight font-extrabold text-leaf-dark">{t.heroTitle}</h1>
        <p className="mt-2 text-lg">{t.heroSub}</p>

        <div className="mt-5 rounded-3xl border-2 border-gold bg-white p-5" aria-live="polite">
          {dates === null ? (
            <div className="h-16 animate-pulse rounded-xl bg-cream" />
          ) : next ? (
            <>
              <p className="text-sm font-bold tracking-wide text-leaf uppercase">{t.nextOpen}</p>
              <ul className="mt-1 space-y-1">
                {dates.map((d) => (
                  <li key={d.date} className="text-xl font-extrabold text-chili">
                    {formatDay(d.date, lang)} {d.soldOut && <span className="ml-1 rounded bg-ink px-2 text-sm text-white">{t.soldOut}</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-sm">{t.orderBy}: {formatCutoff(next.cutoffAt, lang)}</p>
            </>
          ) : (
            <p>{t.noOpen}</p>
          )}
          <Link href="/order" className="mt-4 flex h-14 items-center justify-center rounded-full bg-chili text-lg font-extrabold text-white">
            {t.orderNow}
          </Link>
        </div>
      </section>

      {/* MENU */}
      <section className="mx-auto mt-12 max-w-3xl px-4" id="menu">
        <h2 className="font-display text-3xl font-extrabold text-leaf-dark">{t.menuTitle}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {menu.map((m) => (
            <article key={m.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="relative aspect-square bg-leaf/10">
                <Image src={m.image} alt={m.name[lang]} fill className="object-cover" sizes="(min-width:640px) 33vw, 100vw" />
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-extrabold">{m.name[lang]}</h3>
                <p className="text-sm">{m.desc[lang]}</p>
                <p className="mt-2 text-2xl font-extrabold text-chili">
                  {m.price === null ? <span className="text-base text-ink/60">{t.comingSoon}</span> : <>{formatRM(toSen(m.price))} <span className="text-sm font-bold text-ink/60">{t.perPiece}</span></>}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-gold/20 p-4">
          <p className="font-bold">{t.addonsTitle}</p>
          <ul className="mt-1">
            {shop.addons.map((a) => (
              <li key={a.id}>{a.name[lang]}: <b className="text-chili">{a.price === null ? t.comingSoon : `+${formatRM(toSen(a.price))}`}</b></li>
            ))}
          </ul>
          <p className="mt-2 text-sm">{t.minNote(shop.minChang)}</p>
        </div>
      </section>

      {/* HOW TO ORDER */}
      <section className="mx-auto mt-12 max-w-3xl px-4">
        <h2 className="font-display text-3xl font-extrabold text-leaf-dark">{t.howTitle}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-4 rounded-2xl bg-white p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf text-xl font-extrabold text-white">{i + 1}</span>
              <span className="font-bold">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 rounded-2xl bg-white p-4"><b>{t.deliveryTitle}:</b> {t.deliveryText(shop.delivery.startTime)}</p>
      </section>

      {/* EVENTS */}
      <section className="mx-auto mt-12 max-w-3xl px-4">
        <div className="rounded-3xl bg-leaf p-6 text-cream">
          <h2 className="font-display text-3xl font-extrabold">{t.eventsTitle}</h2>
          <p className="mt-2 text-lg">{t.eventsText}</p>
          <a href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener" className="mt-4 flex h-14 items-center justify-center rounded-full bg-gold font-extrabold text-ink">
            {t.eventsCta}
          </a>
        </div>
      </section>

      {/* STORY: hidden on the live site until the text is filled in */}
      {(shop.story[lang] || isDev) && (
        <section className="mx-auto mt-12 max-w-3xl px-4">
          <h2 className="font-display text-3xl font-extrabold text-leaf-dark">{t.storyTitle}</h2>
          {shop.story[lang] ? <p className="mt-3 text-lg whitespace-pre-line">{shop.story[lang]}</p> : <Placeholder>TODO: family story goes in lib/shop.ts → story. Hidden on the live site until filled.</Placeholder>}
        </section>
      )}

      {/* REVIEWS: real ones only; hidden on the live site while empty */}
      {(shop.reviews.length > 0 || isDev) && (
        <section className="mx-auto mt-12 max-w-3xl px-4">
          <h2 className="font-display text-3xl font-extrabold text-leaf-dark">{t.reviewsTitle}</h2>
          {shop.reviews.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {shop.reviews.map((r) => (
                <blockquote key={r.name} className="rounded-2xl bg-white p-4">
                  <p>“{r.quote[lang]}”</p>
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
