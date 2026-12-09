import type { OpenDate, Shop } from "./shop";

const TZ = "Asia/Kuala_Lumpur";

/** "2026-12-10 21:00" in Kuching time → Date */
export function parseKuching(dateTime: string): Date {
  const [d, t = "00:00"] = dateTime.trim().split(" ");
  return new Date(`${d}T${t}:00+08:00`);
}

export function cutoffFor(od: OpenDate, shop: Shop): Date {
  if (od.cutoff) return parseKuching(od.cutoff);
  const day = parseKuching(od.date);
  day.setUTCDate(day.getUTCDate() - shop.defaultCutoff.daysBefore);
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(day);
  return parseKuching(`${ymd} ${shop.defaultCutoff.time}`);
}

export type DateOption = OpenDate & { cutoffAt: Date; soldOut: boolean };

/** Dates still worth showing: cut-off not passed yet. Sold-out ones stay visible. */
export function visibleDates(shop: Shop, now: Date): DateOption[] {
  return shop.openDates
    .map((od) => ({ ...od, soldOut: !!od.soldOut, cutoffAt: cutoffFor(od, shop) }))
    .filter((od) => od.cutoffAt.getTime() > now.getTime())
    .sort((a, b) => a.date.localeCompare(b.date));
}

const locale = (lang: "bm" | "en") => (lang === "bm" ? "ms-MY" : "en-MY");

/** "Jumaat, 11 Disember 2026" / "Friday, 11 December 2026" */
export function formatDay(date: string, lang: "bm" | "en"): string {
  return new Intl.DateTimeFormat(locale(lang), {
    timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(parseKuching(date));
}

/** "Khamis 10 Dis, 9:00 PTG" style, for cut-off notes */
export function formatCutoff(d: Date, lang: "bm" | "en"): string {
  return new Intl.DateTimeFormat(locale(lang), {
    timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(d);
}
