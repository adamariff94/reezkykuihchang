import type { NextRequest } from "next/server";
import { bintuluShop, isBintuluOrder } from "@/lib/bintulu";
import { shop } from "@/lib/shop";
import { cleanOrder, clientIp, fromOwnSite, repriceFromShop, store, tooMany, websiteOrderProblem } from "@/lib/orderBook";

// The website's checkout sends each order here when the customer taps "Send on WhatsApp".
// It lands in the order book as "Check payment". No sign-in: customers can only ADD a new order, never read or change one.
export async function POST(request: NextRequest) {
  // Only the site's own order pages can send orders (stops scripts on other sites posting junk)
  if (!fromOwnSite(request)) return Response.json({ error: "bad-origin" }, { status: 403 });
  const ip = clientIp(request);
  // Per IP, plus a cap for all website orders together, so a flood can't use up the storage allowance
  if (tooMany(`order:${ip}`, 8, 3600) || tooMany("order:all", 120, 3600)) return Response.json({ error: "too-many" }, { status: 429 });
  const s = store();
  if (!s) return Response.json({ error: "no-storage" }, { status: 503 });

  const text = await request.text();
  if (text.length > 20_000) return Response.json({ error: "too-big" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "bad-order" }, { status: 400 });
  }
  const ref = String(body.ref ?? "");
  if (!/^RKC-\d{4}-[2-9A-HJ-NP-Z]{4}$/.test(ref)) return Response.json({ error: "bad-order" }, { status: 400 });

  const now = new Date().toISOString();
  const raw = cleanOrder(ref, { ...body, status: "new", demo: false, createdAt: now, updatedAt: now, history: [{ s: "new", at: now }] });
  if (!raw || !raw.items.length || !raw.name || !raw.phone) return Response.json({ error: "bad-order" }, { status: 400 });
  // Prices and delivery fee are worked out again from shop.ts, so a tampered order can't change them
  // Bintulu open order (/bintulu): its own date, prices and areas from shop.bintulu
  const menu = isBintuluOrder(raw) ? bintuluShop() : shop;
  const order = repriceFromShop(raw, menu);
  if (!order) return Response.json({ error: "bad-order" }, { status: 400 });
  // Only open dates and real quantities, so junk can't fill the book or use up the storage allowance
  const problem = websiteOrderProblem(order, menu);
  if (problem) return Response.json({ error: problem }, { status: 400 });

  // Tapping the button twice must not overwrite what the owners already changed
  if (await s.exists(order.id)) return Response.json({ ok: true, duplicate: true });
  await s.put(order);
  return Response.json({ ok: true });
}
