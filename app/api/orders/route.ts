import type { NextRequest } from "next/server";
import { COOKIE, isSignedIn, store } from "@/lib/orderBook";

const noStore = { "Cache-Control": "no-store" };

// Every order, for the signed-in owners only
export async function GET(request: NextRequest) {
  if (!isSignedIn(request.cookies.get(COOKIE)?.value)) return Response.json({ error: "signed-out" }, { status: 401, headers: noStore });
  const s = store();
  if (!s) return Response.json({ error: "no-storage" }, { status: 503, headers: noStore });
  return Response.json({ orders: await s.all() }, { headers: noStore });
}
