"use client";
import Link from "next/link";
import { t } from "@/lib/copy";
import { shop } from "@/lib/shop";
import { useBintuluState } from "./useOpenDates";
import { formatDay, formatDayShort, formatCutoff, parseKuching } from "@/lib/dates";

/** Homepage (and /order) banner for the Bintulu open order, with the owners' poster.
 *  Shows only while Bintulu orders are open, so it goes away by itself after the cut-off. */
export function BintuluBanner({ compact = false }: { compact?: boolean }) {
  const state = useBintuluState();
  if (state !== "open") return null;
  const b = shop.bintulu;
  const cutoff = formatCutoff(parseKuching(b.cutoff));

  if (compact)
    return (
      <Link href="/bintulu" className="press mt-4 flex items-center gap-3 rounded-2xl border-2 border-gold bg-maroon-dark px-4 py-3 text-cream">
        <span aria-hidden="true" className="text-xl">✈</span>
        <span className="min-w-0 flex-1 text-sm">
          <b className="block text-gold">{t.bt.flag}</b>
          {t.bt.banner(formatDay(b.date))}
        </span>
        <span aria-hidden="true" className="text-2xl text-gold">›</span>
      </Link>
    );

  return (
    <section aria-label={t.bt.title} className="bg-maroon-dark px-4 py-5 text-cream">
      <div className="mx-auto flex max-w-5xl items-center gap-4 md:gap-6">
        <Link href="/bintulu" className="shrink-0" aria-hidden="true" tabIndex={-1}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the owners' poster, shown whole */}
          <img src={b.poster.src} alt="" width={b.poster.w} height={b.poster.h} className="h-auto w-24 rounded-2xl border-2 border-gold min-[400px]:w-28 md:w-36" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold tracking-wide text-gold uppercase">✈ {t.bt.flag}</p>
          <p className="mt-1 font-display text-xl leading-tight font-extrabold md:text-2xl">{t.bt.bannerTitle(formatDayShort(b.date))}</p>
          <p className="mt-1 text-sm text-cream/85">{t.bt.prices}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href="/bintulu" className="press inline-flex min-h-11 items-center rounded-full bg-chili px-5 font-extrabold text-white shadow-[0_3px_0_#8e1b1b]">
              {t.bt.cta} ›
            </Link>
            <span className="text-xs font-bold text-gold">{t.cutoffAt} {cutoff}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
