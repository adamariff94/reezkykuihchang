import type { MetadataRoute } from "next";
import { shop } from "@/lib/shop";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/order", "/privacy"].map((p) => ({ url: `${shop.siteUrl}${p}` }));
}
