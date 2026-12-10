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

/** Today's date in Kuching, "YYYY-MM-DD" */
export const kuchingToday = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);

/** Every Saturday and Sunday from today (Kuching) for the next `weeks` weeks */
export function upcomingWeekends(now: Date, weeks: number): string[] {
  const [y, m, d] = kuchingToday(now).split("-").map(Number);
  const out: string[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    if (day.getUTCDay() === 6 || day.getUTCDay() === 0) out.push(day.toISOString().slice(0, 10));
  }
  return out;
}

/** Dates still worth showing: upcoming weekends plus listed dates, minus closed ones, cut-off not passed.
 *  A listed date overrides the same weekend date (its own cut-off or sold out). Sold-out ones stay visible. */
export function visibleDates(shop: Shop, now: Date): DateOption[] {
  const byDate = new Map<string, OpenDate>();
  if (shop.weekends.on) for (const date of upcomingWeekends(now, shop.weekends.weeksAhead)) byDate.set(date, { date });
  for (const od of shop.openDates) byDate.set(od.date, od);
  for (const closed of shop.closedDates) byDate.delete(closed);
  return [...byDate.values()]
    .map((od) => ({ ...od, soldOut: !!od.soldOut, cutoffAt: cutoffFor(od, shop) }))
    .filter((od) => od.cutoffAt.getTime() > now.getTime())
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "Friday, 11 December 2026" */
export function formatDay(date: string): string {
  return new Intl.DateTimeFormat("en-MY", {
    timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(parseKuching(date));
}

/** "Friday, 11 Dec": compact, for the homepage tag */
export function formatDayShort(date: string): string {
  return new Intl.DateTimeFormat("en-MY", { timeZone: TZ, weekday: "long", day: "numeric", month: "short" }).format(parseKuching(date));
}

/** "Thu, 10 Dec, 9:00 pm", for cut-off notes */
export function formatCutoff(d: Date): string {
  return new Intl.DateTimeFormat("en-MY", {
    timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(d);
}
