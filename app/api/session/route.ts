import type { NextRequest } from "next/server";
import { COOKIE, SESSION_DAYS, checkPasscode, clientIp, fromOwnSite, passcodeSet, passcodeStrong, sessionToken, tooMany, wrongPasscodePause } from "@/lib/orderBook";

const noStore = { "Cache-Control": "no-store" };
const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

// Sign in to the order book with the shared passcode
export async function POST(request: NextRequest) {
  if (!fromOwnSite(request)) return Response.json({ error: "bad-origin" }, { status: 403, headers: noStore });
  if (!passcodeSet()) return Response.json({ error: "no-passcode" }, { status: 503, headers: noStore });
  const ip = clientIp(request);
  // Per phone/IP, plus a cap for everyone together, so guessing from many IPs is slow too
  if (tooMany(`login:${ip}`, 6, 900) || tooMany("login:all", 60, 900)) {
    return Response.json({ error: "too-many" }, { status: 429, headers: { ...noStore, "Retry-After": "900" } });
  }

  const text = await request.text();
  if (text.length > 1000) return Response.json({ error: "wrong" }, { status: 401, headers: noStore });
  let tried = "";
  try {
    tried = String(JSON.parse(text)?.passcode ?? "");
  } catch {}
  if (!checkPasscode(tried)) {
    await wrongPasscodePause();
    return Response.json({ error: "wrong" }, { status: 401, headers: noStore });
  }

  const res = Response.json({ ok: true, weakPasscode: !passcodeStrong() }, { headers: noStore });
  res.headers.append(
    "Set-Cookie",
    `${COOKIE}=${sessionToken()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${60 * 60 * 24 * SESSION_DAYS}${secure}`,
  );
  return res;
}

// Sign out on this phone
export async function DELETE(request: NextRequest) {
  if (!fromOwnSite(request)) return Response.json({ error: "bad-origin" }, { status: 403, headers: noStore });
  const res = Response.json({ ok: true }, { headers: noStore });
  res.headers.append("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
  return res;
}
