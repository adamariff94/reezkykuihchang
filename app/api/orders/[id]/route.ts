import type { NextRequest } from "next/server";
import { COOKIE, clash, cleanOrder, fromOwnSite, isSignedIn, store, validId } from "@/lib/orderBook";

type Ctx = { params: Promise<{ id: string }> };

async function guard(request: NextRequest) {
  if (!fromOwnSite(request)) return { error: Response.json({ error: "bad-origin" }, { status: 403 }) };
  if (!isSignedIn(request.cookies.get(COOKIE)?.value)) return { error: Response.json({ error: "signed-out" }, { status: 401 }) };
  const s = store();
  if (!s) return { error: Response.json({ error: "no-storage" }, { status: 503 }) };
  return { s };
}

// Save (add or replace) one order
export async function PUT(request: NextRequest, { params }: Ctx) {
  const g = await guard(request);
  if (g.error) return g.error;
  const { id } = await params;
  if (!validId(id)) return Response.json({ error: "bad-id" }, { status: 400 });
  const text = await request.text();
  if (text.length > 30_000) return Response.json({ error: "too-big" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "bad-order" }, { status: 400 });
  }
  const order = cleanOrder(id, body);
  if (!order) return Response.json({ error: "bad-order" }, { status: 400 });
  const base = (body as { base?: unknown }).base;
  if (typeof base === "string") {
    const latest = clash(await g.s.one(id), base);
    if (latest !== undefined) return Response.json({ error: "changed", order: latest }, { status: 409 });
  }
  if ((await g.s.put(order)) === "full") return Response.json({ error: "full" }, { status: 507 });
  return Response.json({ ok: true });
}

// Delete one order
export async function DELETE(request: NextRequest, { params }: Ctx) {
  const g = await guard(request);
  if (g.error) return g.error;
  const { id } = await params;
  if (!validId(id)) return Response.json({ error: "bad-id" }, { status: 400 });
  await g.s.remove(id);
  return Response.json({ ok: true });
}
