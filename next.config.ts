import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/* ---------------- security headers ----------------
   Sent with every page. They tell the browser to:
   - only ever use HTTPS (HSTS), never let other sites show this site in a frame (clickjacking),
   - not guess file types, keep the full address private when someone taps an outside link,
   - block camera, mic and location, and only run scripts that come from this site (CSP). */

// Preview builds show Vercel's comment toolbar, which loads from vercel.live
const preview = process.env.VERCEL_ENV === "preview";
const live = preview ? " https://vercel.live" : "";

const siteCsp = [
  "default-src 'self'",
  // Next.js puts small inline scripts on pre-built pages, so inline is allowed here (no customer text is ever put in a page)
  `script-src 'self' 'unsafe-inline'${live}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${live}`,
  `frame-src ${preview ? "https://vercel.live" : "'none'"}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

// The order book page shows what customers typed, so it is locked down harder:
// only its own script (matched by fingerprint, worked out here at build time) may run.
function orderBookCsp() {
  const html = readFileSync(join(process.cwd(), "public/orders/index.html"), "utf8");
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`,
  );
  return [
    "default-src 'self'",
    `script-src ${hashes.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

const common = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const orderBook = [
  { key: "Content-Security-Policy", value: orderBookCsp() },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
  { key: "Referrer-Policy", value: "no-referrer" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // AVIF first: smaller photos on phones
  images: { formats: ["image/avif", "image/webp"] },
  cacheComponents: true,
  partialPrefetching: true,
  // The owners' order book is a plain page in public/orders, opened at /orders
  async rewrites() {
    return [{ source: "/orders", destination: "/orders/index.html" }];
  },
  async headers() {
    return [
      // Everything except the order book gets the site policy
      { source: "/((?!orders).*)", headers: [...common, { key: "Content-Security-Policy", value: siteCsp }] },
      { source: "/orders", headers: [...common, ...orderBook] },
      { source: "/orders/:path*", headers: [...common, ...orderBook] },
      // Order data is never cached anywhere
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
