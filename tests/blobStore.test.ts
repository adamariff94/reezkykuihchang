import { describe, it, expect, vi, beforeEach } from "vitest";

// A pretend Vercel Blob, so we can count how often the real one would be asked
const files = new Map<string, { body: string; etag: string }>();
const calls = { list: 0, get: 0, put: 0 };
let n = 0;
vi.mock("@vercel/blob", () => ({
  list: async () => {
    calls.list++;
    return { blobs: [...files].filter(([p]) => p.startsWith("orders/")).map(([pathname, f]) => ({ pathname, etag: f.etag })), hasMore: false };
  },
  get: async (pathname: string) => {
    calls.get++;
    const f = files.get(pathname);
    if (!f) throw new Error("not found");
    return { statusCode: 200, stream: new Response(f.body).body };
  },
  put: async (pathname: string, body: string) => {
    calls.put++;
    const etag = `e${++n}`;
    files.set(pathname, { body, etag });
    return { pathname, etag };
  },
  del: async (pathname: string) => void files.delete(pathname),
}));

describe("order storage keeps Blob usage low", () => {
  beforeEach(() => {
    process.env.BLOB_READ_WRITE_TOKEN = "test";
    vi.useFakeTimers();
  });

  it("downloads an order once, and again only after it changes", async () => {
    const { store, sampleOrders } = await import("../lib/orderBook");
    const s = store()!;
    const [a, b] = sampleOrders(new Date("2026-12-15T02:00:00Z"));
    await s.put(a);
    await s.put(b);

    expect((await s.all()).length).toBe(2);
    const firstGets = calls.get;
    expect(firstGets).toBe(0); // both were just saved by this server, nothing to download

    vi.advanceTimersByTime(60_000);
    expect((await s.all()).length).toBe(2);
    expect(calls.get).toBe(firstGets); // unchanged orders aren't downloaded again
    const lists = calls.list;

    await s.all(); // asked again straight away: the recent list is reused
    expect(calls.list).toBe(lists);

    // Another server changes an order: it's downloaded once
    files.set(`orders/${a.id}.json`, { body: JSON.stringify({ ...a, status: "paid" }), etag: "other" });
    vi.advanceTimersByTime(60_000);
    const after = await s.all();
    expect(after.find((o) => o.id === a.id)?.status).toBe("paid");
    expect(calls.get).toBe(firstGets + 1);
  });

  it("remembers that the samples were added", async () => {
    const { store } = await import("../lib/orderBook");
    const s = store()!;
    await s.markSeeded();
    const before = calls.get;
    expect(await s.seeded()).toBe(true);
    expect(await s.seeded()).toBe(true);
    expect(calls.get).toBe(before);
  });
});
