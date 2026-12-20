import { shop as theShop, type Shop } from "./shop";
import { parseKuching } from "./dates";

/* Bintulu open order: the same checkout as /order, with its own date, menu and areas.
   Everything comes from shop.bintulu in lib/shop.ts. */

/** The shop as the Bintulu page sees it: one date, Bintulu prices, Bintulu areas, no custom orders. */
export function bintuluShop(base: Shop = theShop): Shop {
  const b = base.bintulu;
  return {
    ...base,
    minChang: b.minChang,
    chang: b.chang,
    duckRice: [],
    weekends: { on: false, weeksAhead: 0 },
    closedDates: [],
    openDates: [{ date: b.date, cutoff: b.cutoff }],
    delivery: { startTime: "", areas: b.areas },
  };
}

/** "open": taking orders. "closed": cut-off passed, but the day hasn't ended. "off": back to normal. */
export type BintuluState = "open" | "closed" | "off";
export function bintuluState(now: Date, base: Shop = theShop): BintuluState {
  const b = base.bintulu;
  if (!b.on || now.getTime() > parseKuching(b.showUntil).getTime()) return "off";
  return now.getTime() < parseKuching(b.cutoff).getTime() ? "open" : "closed";
}

/** A website order meant for Bintulu: its date is the Bintulu day and every item is a Bintulu item. */
export function isBintuluOrder(o: { date: string; items: { name: string }[] }, base: Shop = theShop): boolean {
  const b = base.bintulu;
  if (!b.on || o.date !== b.date || !o.items.length) return false;
  const names = new Set(b.chang.map((c) => c.name.toLowerCase()));
  return o.items.every((i) => names.has(i.name.toLowerCase()));
}
