import type { NextRequest } from "next/server";
import { icsFile } from "@/lib/calendar";
import { shop } from "@/lib/shop";

// "Add to calendar" after an order is sent. A real .ics link works on iPhone (opens Calendar),
// Android and desktop, which a data: link doesn't do reliably. Only the date and order ref go in it.
export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? "";
  const ref = request.nextUrl.searchParams.get("ref") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return new Response("Bad date", { status: 400 });
  const safeRef = /^RKC-\d{4}-[2-9A-HJ-NP-Z]{4}$/.test(ref) ? ref : undefined;
  return new Response(icsFile(date, shop.name, safeRef), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="reezky-delivery-${date}.ics"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
