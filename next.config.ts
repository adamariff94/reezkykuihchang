import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
      {
        source: "/orders/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      { source: "/orders", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "X-Frame-Options", value: "DENY" }] },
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
