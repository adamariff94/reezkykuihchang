"use client";
import { useSyncExternalStore } from "react";
import { shop } from "@/lib/shop";
import { visibleDates, type DateOption } from "@/lib/dates";

/** Works out open dates in the visitor's browser, so dates expire without a redeploy.
 *  Returns null on the server / before the browser has checked the time. Re-checks every minute. */
let cache: { minute: number; dates: DateOption[] } | null = null;
function snapshot(): DateOption[] {
  const minute = Math.floor(Date.now() / 60_000);
  if (!cache || cache.minute !== minute) cache = { minute, dates: visibleDates(shop, new Date()) };
  return cache.dates;
}
function subscribe(cb: () => void) {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
}

export function useOpenDates(): DateOption[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
