/* =====================================================================
   ORDER BOOK: server side (storage, passcode, checks)
   ---------------------------------------------------------------------
   Orders are kept in Vercel Blob (private store connected to the project,
   which sets BLOB_READ_WRITE_TOKEN by itself). Website orders land here automatically.
   The owners sign in with one shared passcode: ORDER_BOOK_PASSCODE.
   Change the passcode in Vercel and every signed-in phone is signed out.
   ===================================================================== */
import { createHmac, timingSafeEqual } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import { shop as theShop, type Shop } from "./shop";
import { visibleDates, cutoffFor, isCustomDate } from "./dates";
import { toSen } from "./money";
import { bintuluShop } from "./bintulu";

export const COOKIE = "rkc_orders";
const MAX_ORDERS = 5000;

const STATUSES = ["new", "paid", "packed", "out", "delivered", "cancelled"] as const;
const KINDS = ["chang", "addon", "other"] as const;

export type Item = { name: string; qty: number; sen: number | null; kind: (typeof KINDS)[number] };
export type Order = {
  id: string;
  ref: string;
  date: string;
  items: Item[];
  area: string;
  deliverySen: number | null;
  name: string;
  phone: string;
  address: string;
  notes: string;
  status: (typeof STATUSES)[number];
  createdAt: string;
  updatedAt: string;
  history: { s: string; at: string }[];
  payAfterFee?: boolean;
  /** Pre-orders from /order: the delivery fee is part of the total the customer already paid. */
  feeIncluded?: boolean;
  demo?: boolean;
};

/* ---------------- passcode ---------------- */

const passcode = () => process.env.ORDER_BOOK_PASSCODE?.trim() || "";

/** How long a phone stays signed in before it must type the passcode again. */
export const SESSION_DAYS = 60;

const sign = (code: string, issued: string) =>
  createHmac("sha256", code).update(`reezky-order-book-v2:${issued}`).digest("base64url");

/** Cookie value: "<when it was issued>.<signature>". The passcode itself never sits in the browser,
 *  a cookie can't be made without knowing the passcode, and it stops working after SESSION_DAYS. */
export function sessionToken(code = passcode(), now = Date.now()): string {
  const issued = Math.floor(now / 1000).toString(36);
  return `${issued}.${sign(code, issued)}`;
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function passcodeSet() {
  return passcode().length >= 6;
}
/** True when the passcode is long enough to resist guessing (shown as a warning in the order book otherwise). */
export function passcodeStrong() {
  return passcode().length >= 12;
}
export function checkPasscode(tried: string) {
  return passcodeSet() && same(String(tried).trim(), passcode());
}
export function isSignedIn(cookieValue: string | undefined, now = Date.now()) {
  if (!passcodeSet() || !cookieValue) return false;
  const [issued, sig, extra] = cookieValue.split(".");
  if (!issued || !sig || extra !== undefined || !/^[0-9a-z]{1,10}$/.test(issued)) return false;
  const age = now / 1000 - parseInt(issued, 36);
  if (!(age >= -300 && age < SESSION_DAYS * 86400)) return false;
  return same(sig, sign(passcode(), issued));
}

/** Requests that change something must come from this site's own pages (stops other sites
 *  from posting orders or acting for a signed-in owner). Browsers always send Origin on these. */
export function fromOwnSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The visitor's IP as Vercel sees it (Vercel sets x-real-ip itself; it can't be faked by the visitor). */
export function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ||
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    "unknown"
  );
}

/* ---------------- storage ---------------- */
// One private JSON file per order in Vercel Blob: orders/<id>.json

type Store = {
  all(): Promise<Order[]>;
  exists(id: string): Promise<boolean>;
  /** The saved copy of one order, read fresh (used to spot a change made on another phone). */
  one(id: string): Promise<Order | null>;
  put(o: Order): Promise<"ok" | "full">;
  remove(id: string): Promise<void>;
  seeded(): Promise<boolean>;
  markSeeded(): Promise<void>;
};

const pathFor = (id: string) => `orders/${id}.json`;
const SEEDED = "meta/samples-added.json";

// Vercel Blob counts every list, upload and uncached read, and the free plan has a monthly allowance
// (a few thousand). Going over locks the store for 30 days, so this keeps the counts low:
// - each order's content is remembered by its ETag and only downloaded again when it changed
// - the list of orders is reused for a few seconds when several phones ask at once
// - "samples added" is remembered once it's true
type Cached = { etag: string; order: Order };
const bodies = new Map<string, Cached>();
let listCache: { at: number; blobs: { pathname: string; etag: string }[] } | null = null;
let seededKnown = false;
const LIST_TTL_MS = 15_000;

function blobStore(): Store {
  const opts = { access: "private" as const, addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" };
  const listAll = async () => {
    if (listCache && Date.now() - listCache.at < LIST_TTL_MS) return listCache.blobs;
    const out: { pathname: string; etag: string }[] = [];
    let cursor: string | undefined;
    do {
      const r = await list({ prefix: "orders/", limit: 1000, cursor });
      out.push(...r.blobs.map((b) => ({ pathname: b.pathname, etag: b.etag })));
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    listCache = { at: Date.now(), blobs: out };
    return out;
  };
  const read = async (pathname: string, etag: string) => {
    const hit = bodies.get(pathname);
    if (hit && hit.etag === etag) return hit.order;
    const r = await get(pathname, { access: "private", useCache: false });
    if (!r || r.statusCode !== 200) return null;
    const order = JSON.parse(await new Response(r.stream).text()) as Order;
    bodies.set(pathname, { etag, order });
    return order;
  };
  // Keeps the remembered list in step with this server's own changes
  const remember = (pathname: string, etag: string | null) => {
    if (!listCache) return;
    const rest = listCache.blobs.filter((b) => b.pathname !== pathname);
    listCache = { ...listCache, blobs: etag ? [...rest, { pathname, etag }] : rest };
  };
  return {
    async all() {
      const blobs = await listAll();
      const orders = await Promise.all(blobs.map((b) => read(b.pathname, b.etag).catch(() => null)));
      return orders.filter((o): o is Order => !!o);
    },
    async exists(id) {
      if (listCache?.blobs.some((b) => b.pathname === pathFor(id))) return true;
      return !!(await get(pathFor(id), { access: "private", useCache: false }).catch(() => null));
    },
    async one(id) {
      const r = await get(pathFor(id), { access: "private", useCache: false }).catch(() => null);
      if (!r || r.statusCode !== 200) return null;
      return JSON.parse(await new Response(r.stream).text()) as Order;
    },
    async put(o) {
      const r = await put(pathFor(o.id), JSON.stringify(o), opts);
      bodies.set(pathFor(o.id), { etag: r.etag, order: o });
      remember(pathFor(o.id), r.etag);
      return "ok";
    },
    async remove(id) {
      await del(pathFor(id));
      bodies.delete(pathFor(id));
      remember(pathFor(id), null);
    },
    async seeded() {
      if (seededKnown) return true;
      seededKnown = !!(await get(SEEDED, { access: "private", useCache: false }).catch(() => null));
      return seededKnown;
    },
    async markSeeded() {
      await put(SEEDED, "{}", opts);
      seededKnown = true;
    },
  };
}

// Only for running on a laptop without Blob. Never used on the live site.
const mem = new Map<string, Order>();
let memSeeded = false;
const memoryStore: Store = {
  async all() {
    return [...mem.values()];
  },
  async exists(id) {
    return mem.has(id);
  },
  async one(id) {
    return mem.get(id) ?? null;
  },
  async put(o) {
    if (!mem.has(o.id) && mem.size >= MAX_ORDERS) return "full";
    mem.set(o.id, o);
    return "ok";
  },
  async remove(id) {
    mem.delete(id);
  },
  async seeded() {
    return memSeeded;
  },
  async markSeeded() {
    memSeeded = true;
  },
};

export function store(): Store | null {
  if (process.env.BLOB_READ_WRITE_TOKEN) return blobStore();
  return process.env.NODE_ENV === "production" ? null : memoryStore;
}

/** Simple per-server-instance limiter (sign-in tries, website orders) */
const hits = new Map<string, { n: number; until: number }>();
export function tooMany(key: string, max: number, windowSec: number) {
  const now = Date.now(), h = hits.get(key);
  // Keep memory small if someone sprays many IPs
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
  const next = h && h.until > now ? { n: h.n + 1, until: h.until } : { n: 1, until: now + windowSec * 1000 };
  hits.set(key, next);
  return next.n > max;
}

/* ---------------- sample orders ---------------- */
// Shown the first time the book opens, so the family can see how it works. "Clear samples" removes them for good.

export function sampleOrders(now: Date): Order[] {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(now);
  const [y, m, d] = today.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  const sat = new Date(base);
  sat.setUTCDate(base.getUTCDate() + ((6 - base.getUTCDay() + 7) % 7 || 7));
  const sun = new Date(sat);
  sun.setUTCDate(sat.getUTCDate() + 1);
  const [d1, d2] = [sat, sun].map((x) => x.toISOString().slice(0, 10));
  const ts = now.toISOString();
  const A = "Kuching City A (within 10 km)", B = "Kuching City B (10 to 25 km)";
  const rows: [string, string, string, [string, number, number, Item["kind"]][], string, number | null, Order["status"], string][] = [
    ["SMP1", d1, "Aina", [["Beef Chang", 4, 2800, "chang"], ["Chicken Chang", 2, 1200, "chang"], ["Beef Chang with Ground Peanuts", 2, 1500, "chang"]], A, 900, "new", "Extra sambal if you have"],
    ["SMP2", d1, "Hafiz", [["Beef Chang", 10, 7000, "chang"]], B, 1300, "paid", ""],
    ["SMP3", d1, "Mei Ling", [["Chicken Chang", 6, 3600, "chang"]], A, 900, "packed", ""],
    ["SMP4", d1, "Rahman", [["Beef Chang", 5, 3500, "chang"], ["Chicken Chang", 5, 3000, "chang"]], "Outside Kuching", null, "new", ""],
    ["SMP5", d2, "Siti", [["Beef Chang", 2, 1400, "chang"]], B, 1300, "paid", "Deliver after 2pm"],
  ];
  return rows.map(([k, date, name, items, area, fee, status, notes]) => {
    const ref = `RKC-${date.slice(8, 10)}${date.slice(5, 7)}-${k}`;
    return {
      id: ref, ref, date, name, area, deliverySen: fee, status, notes,
      items: items.map(([n, qty, sen, kind]) => ({ name: n, qty, sen, kind })),
      phone: "012-585 0767", address: `Sample address, ${area.includes("Outside") ? "Sibu" : "Kuching"}`,
      createdAt: ts, updatedAt: ts, history: [{ s: status, at: ts }], demo: true,
    };
  });
}

/* ---------------- checking what phones send ---------------- */

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const int = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : null;

export const validId = (id: string) => /^[A-Za-z0-9_-]{3,60}$/.test(id);

/** Keeps only the fields the order book uses, with sane sizes. Returns null if it isn't an order. */
export function cleanOrder(id: string, body: unknown): Order | null {
  if (!validId(id) || !body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const date = str(b.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 30).flatMap((raw): Item[] => {
    if (!raw || typeof raw !== "object") return [];
    const i = raw as Record<string, unknown>;
    const name = str(i.name, 60).trim();
    const qty = int(i.qty, 0, 9999);
    if (!name || !qty) return [];
    const kind = KINDS.includes(i.kind as Item["kind"]) ? (i.kind as Item["kind"]) : "other";
    return [{ name, qty, sen: int(i.sen, 0, 100_000_000), kind }];
  });
  const status = STATUSES.includes(b.status as Order["status"]) ? (b.status as Order["status"]) : "new";
  const history = (Array.isArray(b.history) ? b.history : []).slice(-20).flatMap((h) =>
    h && typeof h === "object" ? [{ s: str((h as Record<string, unknown>).s, 20), at: str((h as Record<string, unknown>).at, 40) }] : [],
  );
  const o: Order = {
    id,
    ref: str(b.ref, 40),
    date,
    items,
    area: str(b.area, 100),
    deliverySen: b.deliverySen === null ? null : int(b.deliverySen, 0, 10_000_000),
    name: str(b.name, 100),
    phone: str(b.phone, 40),
    address: str(b.address, 600),
    notes: str(b.notes, 600),
    status,
    createdAt: str(b.createdAt, 40),
    updatedAt: str(b.updatedAt, 40),
    history,
  };
  if (b.payAfterFee === true) o.payAfterFee = true;
  if (b.feeIncluded === true && o.deliverySen !== null) o.feeIncluded = true;
  if (b.demo === true) o.demo = true;
  return o;
}

/* ---------------- shop settings for the order book page ---------------- */
// The order book reads prices, areas and open dates from lib/shop.ts through this,
// so there is only ONE place to change them.

export function bookSettings(shop: Shop = theShop, now = new Date()) {
  const open = new Set(visibleDates(shop, now).map((d) => d.date));
  // Every listed date (also past ones, so older orders keep their place), with whether it's still taking orders
  const listed = new Map(shop.openDates.map((od) => [od.date, od]));
  for (const d of visibleDates(shop, now)) if (!listed.has(d.date)) listed.set(d.date, d);
  // Bintulu open order: its items, areas and day are added, each marked with the day it belongs to (only),
  // so the order book's form shows them for that day only and the kitchen groups them under Beef / Chicken.
  const b = shop.bintulu.on ? shop.bintulu : null;
  const bt = b ? bintuluShop(shop) : null;
  return {
    startTime: shop.delivery.startTime,
    minChang: shop.minChang,
    chang: [
      ...shop.chang.map((c) => ({ id: c.id, name: c.name, sen: toSen(c.price), group: c.group, option: c.option })),
      ...(b ? b.chang.map((c) => ({ id: c.id, name: c.name, sen: toSen(c.price), group: c.group, option: c.option, only: b.date })) : []),
    ],
    // Beef / Chicken headings, so the kitchen and the order form can group the fillings under them
    groups: shop.changGroups.map((g) => ({ id: g.id, name: g.name })),
    // Add-ons are now their own menu items (e.g. "Beef Chang with Ground Peanuts"). Older orders that still
    // list "Ground peanuts" or "Salted egg yolk" as add-ons keep showing them as they were saved.
    addons: [] as { id: string; name: string; sen: number }[],
    // Custom-order items (price null) are sold per piece at customPrice, so they show in the book too
    others: shop.duckRice.filter((d) => (d.price ?? d.customPrice) != null).map((d) => ({ id: d.id, name: d.name, sen: toSen((d.price ?? d.customPrice) as number) })),
    areas: [
      ...shop.delivery.areas.map((a) => ({ id: a.id, name: a.name, sen: a.fee === null ? null : toSen(a.fee) })),
      // noFee: the customer settles it themselves (rider in Bintulu) or collects, so no "Grab fee to set"
      ...(b ? b.areas.map((a) => ({ id: a.id, name: a.name, sen: null, only: b.date, noFee: a.riderFee ? "Rider fee paid by customer" : "Self-collect" })) : []),
    ],
    dates: [
      ...[...listed.values()]
      .filter((od) => !shop.closedDates.includes(od.date))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((od) => ({ date: od.date, open: open.has(od.date) && !od.soldOut, soldOut: !!od.soldOut, cutoff: cutoffFor(od, shop).toISOString() })),
      ...(b && bt && !listed.has(b.date)
        ? [{ date: b.date, open: visibleDates(bt, now).length > 0, soldOut: false, cutoff: cutoffFor(bt.openDates[0], bt).toISOString(), label: "Bintulu" }]
        : []),
    ].sort((x, y) => x.date.localeCompare(y.date)),
  };
}

/** Website orders: prices always come from shop.ts, never from the customer's phone.
 *  Returns null when an item or area isn't on the menu. */
export function repriceFromShop(o: Order, shop: Shop = theShop): Order | null {
  const menu = new Map<string, { sen: number; kind: Item["kind"] }>();
  for (const c of shop.chang) menu.set(c.name.toLowerCase(), { sen: toSen(c.price), kind: "chang" });
  for (const d of shop.duckRice) {
    const unit = d.price ?? d.customPrice;
    if (unit != null) menu.set(d.name.toLowerCase(), { sen: toSen(unit), kind: "other" });
  }
  const items: Item[] = [];
  for (const i of o.items) {
    const m = menu.get(i.name.toLowerCase());
    if (!m) return null;
    items.push({ name: i.name, qty: i.qty, sen: i.qty * m.sen, kind: m.kind });
  }
  const area = shop.delivery.areas.find((a) => a.name === o.area);
  if (!area) return null;
  // Pre-orders (from /order) pay the area's delivery fee up front, inside the total.
  // Custom orders (only custom items) and areas without a set fee start with "Grab fee to set", settled on WhatsApp.
  const customOnly = items.every((i) => i.kind === "other");
  const { feeIncluded: _ignored, ...rest } = o;
  void _ignored;
  if (customOnly || area.fee === null) return { ...rest, items, deliverySen: null };
  return { ...rest, items, deliverySen: toSen(area.fee), feeIncluded: true };
}

/** Website orders must be for a date that is still open (with a short grace after the 5pm cutoff, for
 *  customers who opened the page just before it), and meet the minimum of chang. Custom orders
 *  (kind "other" only) can be any day in shop.customOrders' window, minimum customOrders.minQty pieces. Stops junk orders filling the book and using up the storage allowance. */
export const CUTOFF_GRACE_MS = 2 * 60 * 60 * 1000;
export function websiteOrderProblem(o: Order, shop: Shop = theShop, now = new Date()): string | null {
  // Custom orders (only custom items): any day within the custom window, at least minQty pieces in total
  if (o.items.length && o.items.every((i) => i.kind === "other")) {
    if (!isCustomDate(o.date, shop, new Date(now.getTime() - CUTOFF_GRACE_MS))) return "date-closed";
    if (o.items.reduce((s, i) => s + i.qty, 0) < shop.customOrders.minQty) return "below-minimum";
    return null;
  }
  const open = visibleDates(shop, new Date(now.getTime() - CUTOFF_GRACE_MS)).find((d) => d.date === o.date);
  if (!open || open.soldOut) return "date-closed";
  const chang = o.items.filter((i) => i.kind === "chang").reduce((s, i) => s + i.qty, 0);
  const custom = o.items.filter((i) => i.kind === "other").reduce((s, i) => s + i.qty, 0);
  if (chang === 0 && custom === 0) return "no-items";
  if (chang > 0 && chang < shop.minChang) return "below-minimum";
  return null;
}

/** Two phones, one order: each save says which version of the order the phone was looking at
 *  (its updatedAt, or "" for a new one). If the saved copy has moved on since, the save is refused
 *  and the phone is sent the latest copy instead, so a stale screen can't undo the other phone's change.
 *  Returns the latest copy (or null if it was deleted) when there's a clash, undefined when it's fine. */
export function clash(saved: Order | null, base: unknown): Order | null | undefined {
  if (typeof base !== "string") return undefined; // older pages that don't send it: save as before
  if (!saved) return base === "" ? undefined : null;
  return saved.updatedAt === base ? undefined : saved;
}

/** Wrong passcode tries wait a moment before the answer, which slows guessing even across servers. */
export const wrongPasscodePause = () => new Promise((r) => setTimeout(r, 1200));
