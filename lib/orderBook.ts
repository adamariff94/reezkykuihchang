/* =====================================================================
   ORDER BOOK: server side (storage, passcode, checks)
   ---------------------------------------------------------------------
   Orders are kept in Upstash Redis (added from the Vercel Marketplace,
   which sets KV_REST_API_URL and KV_REST_API_TOKEN by itself).
   The owners sign in with one shared passcode: ORDER_BOOK_PASSCODE.
   Change the passcode in Vercel and every signed-in phone is signed out.
   ===================================================================== */
import { createHmac, timingSafeEqual } from "node:crypto";
import { Redis } from "@upstash/redis";

export const COOKIE = "rkc_orders";
const KEY = "orders";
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
  demo?: boolean;
};

/* ---------------- passcode ---------------- */

const passcode = () => process.env.ORDER_BOOK_PASSCODE?.trim() || "";

/** Cookie value: a signature of the passcode, so the passcode itself never sits in the browser. */
export function sessionToken(code = passcode()): string {
  return createHmac("sha256", code).update("reezky-order-book-v1").digest("base64url");
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function passcodeSet() {
  return passcode().length >= 6;
}
export function checkPasscode(tried: string) {
  return passcodeSet() && same(String(tried).trim(), passcode());
}
export function isSignedIn(cookieValue: string | undefined) {
  return passcodeSet() && !!cookieValue && same(cookieValue, sessionToken());
}

/* ---------------- storage ---------------- */

type Store = {
  all(): Promise<Order[]>;
  put(o: Order): Promise<"ok" | "full">;
  remove(id: string): Promise<void>;
  hit(key: string, windowSec: number): Promise<number>;
};

function redisStore(r: Redis): Store {
  return {
    async all() {
      const h = (await r.hgetall<Record<string, Order | string>>(KEY)) ?? {};
      return Object.values(h).map((v) => (typeof v === "string" ? (JSON.parse(v) as Order) : v));
    },
    async put(o) {
      const exists = await r.hexists(KEY, o.id);
      if (!exists && (await r.hlen(KEY)) >= MAX_ORDERS) return "full";
      await r.hset(KEY, { [o.id]: JSON.stringify(o) });
      return "ok";
    },
    async remove(id) {
      await r.hdel(KEY, id);
    },
    async hit(key, windowSec) {
      const n = await r.incr(key);
      if (n === 1) await r.expire(key, windowSec);
      return n;
    },
  };
}

// Only for running on a laptop without Redis. Never used on the live site.
const mem = new Map<string, Order>();
const hits = new Map<string, { n: number; until: number }>();
const memoryStore: Store = {
  async all() {
    return [...mem.values()];
  },
  async put(o) {
    if (!mem.has(o.id) && mem.size >= MAX_ORDERS) return "full";
    mem.set(o.id, o);
    return "ok";
  },
  async remove(id) {
    mem.delete(id);
  },
  async hit(key, windowSec) {
    const now = Date.now(), h = hits.get(key);
    const next = h && h.until > now ? { n: h.n + 1, until: h.until } : { n: 1, until: now + windowSec * 1000 };
    hits.set(key, next);
    return next.n;
  },
};

export function store(): Store | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStore(new Redis({ url, token }));
  return process.env.NODE_ENV === "production" ? null : memoryStore;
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
  if (b.demo === true) o.demo = true;
  return o;
}
