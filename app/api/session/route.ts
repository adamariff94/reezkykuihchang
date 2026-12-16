import type { NextRequest } from "next/server";
import { COOKIE, checkPasscode, passcodeSet, sessionToken, tooMany, wrongPasscodePause } from "@/lib/orderBook";

// Sign in to the order book with the shared passcode
export async function POST(request: NextRequest) {
  if (!passcodeSet()) return Response.json({ error: "no-passcode" }, { status: 503 });
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(`login:${ip}`, 6, 900)) return Response.json({ error: "too-many" }, { status: 429 });

  const body = await request.json().catch(() => ({}));
  if (!checkPasscode(String(body?.passcode ?? ""))) {
    await wrongPasscodePause();
    return Response.json({ error: "wrong" }, { status: 401 });
  }

  const res = Response.json({ ok: true });
  res.headers.append(
    "Set-Cookie",
    `${COOKIE}=${sessionToken()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${60 * 60 * 24 * 180}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
  );
  return res;
}

// Sign out on this phone
export async function DELETE() {
  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`);
  return res;
}
