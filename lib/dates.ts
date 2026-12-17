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

/** Custom orders: any day from today + daysNotice to today + daysAhead (Kuching dates, "YYYY-MM-DD"). */
export function customDateRange(shop: Shop, now: Date): { min: string; max: string } {
  const [y, m, d] = kuchingToday(now).split("-").map(Number);
  const at = (n: number) => new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  return { min: at(shop.customOrders.daysNotice), max: at(shop.customOrders.daysAhead) };
}

/** Is this a date customers can pick for a custom order? */
export function isCustomDate(date: string, shop: Shop, now: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { min, max } = customDateRange(shop, now);
  return date >= min && date <= max && !shop.closedDates.includes(date);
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

/** Groups dates that fall on back-to-back days, e.g. Fri 1 + Sat 2 Jan → one group. */
export function groupConsecutive<T extends { date: string }>(list: T[]): T[][] {
  const out: T[][] = [];
  for (const d of list) {
    const last = out.at(-1)?.at(-1);
    const gap = last ? (parseKuching(d.date).getTime() - parseKuching(last.date).getTime()) / 86_400_000 : 0;
    if (last && gap === 1) out.at(-1)!.push(d);
    else out.push([d]);
  }
  return out;
}

/** "Fri 1 & Sat 2 Jan" for a group of dates (one or more, same or different months) */
export function formatDayGroup(dates: string[]): string {
  const f = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-MY", { timeZone: TZ, ...o }).format(parseKuching(d));
  const day = (d: string) => `${f(d, { weekday: "short" })} ${f(d, { day: "numeric" })}`;
  const mon = (d: string) => f(d, { month: "short" });
  if (dates.length === 1) return `${day(dates[0])} ${mon(dates[0])}`;
  const last = dates[dates.length - 1];
  const head = dates.slice(0, -1).map((d) => (mon(d) === mon(last) ? day(d) : `${day(d)} ${mon(d)}`)).join(", ");
  return `${head} & ${day(last)} ${mon(last)}`;
}
