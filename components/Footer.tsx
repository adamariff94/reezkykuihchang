"use client";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { shop } from "@/lib/shop";

export function Footer() {
  const { lang, t } = useLang();
  return (
    <footer className="mt-12 bg-leaf-dark px-4 py-10 text-cream">
      <div className="mx-auto max-w-3xl space-y-3 text-center">
        <p className="font-display text-xl font-extrabold">{shop.name}</p>
        <p>{shop.city}</p>
        <p className="font-bold text-gold">{shop.halalLabel[lang]}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a className="rounded-full border border-cream/40 px-4 py-2" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">
            Instagram @{shop.instagram}
          </a>
          <a className="rounded-full border border-cream/40 px-4 py-2" href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener">
            WhatsApp {shop.whatsappDisplay}
          </a>
        </div>
        <p className="pt-4 text-sm opacity-70">
          <Link href="/privacy" className="underline">{t.privacy}</Link> · © {shop.name}
        </p>
      </div>
    </footer>
  );
}
