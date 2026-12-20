"use client";
import { useSyncExternalStore } from "react";
import { shop as theShop, type Shop } from "@/lib/shop";
import { visibleDates, type DateOption } from "@/lib/dates";
import { bintuluState, type BintuluState } from "@/lib/bintulu";

/** Works out open dates in the visitor's browser, so dates expire without a redeploy.
 *  Returns null on the server / before the browser has checked the time. Re-checks every minute.
 *  Pass another shop (e.g. the Bintulu one) to get its dates instead. */
const caches = new WeakMap<Shop, { minute: number; dates: DateOption[] }>();
function snapshotFor(s: Shop): DateOption[] {
  const minute = Math.floor(Date.now() / 60_000);
  let c = caches.get(s);
  if (!c || c.minute !== minute) caches.set(s, (c = { minute, dates: visibleDates(s, new Date()) }));
  return c.dates;
}
function subscribe(cb: () => void) {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
}

export function useOpenDates(s: Shop = theShop): DateOption[] | null {
  return useSyncExternalStore(subscribe, () => snapshotFor(s), () => null);
}

/** Bintulu open order: "open", "closed" or "off", worked out by the clock in the browser (null before that). */
export function useBintuluState(): BintuluState | null {
  return useSyncExternalStore(subscribe, () => bintuluState(new Date()), () => null);
}
