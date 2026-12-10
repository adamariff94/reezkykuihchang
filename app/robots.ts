import type { MetadataRoute } from "next";
import { shop } from "@/lib/shop";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/orders", "/api/"] }, sitemap: `${shop.siteUrl}/sitemap.xml` };
}
