"use client";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { shop } from "@/lib/shop";

export function Header() {
  const { lang, setLang, t } = useLang();
  return (
    <header className="sticky top-0 z-20 border-b border-leaf/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-display text-lg font-extrabold text-leaf-dark">
          {shop.name}
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "bm" ? "en" : "bm")}
            className="h-11 min-w-11 rounded-full border-2 border-leaf px-3 text-sm font-bold text-leaf"
            aria-label="Language / Bahasa"
          >
            {t.switchTo}
          </button>
          <Link href="/order" className="flex h-11 items-center rounded-full bg-chili px-5 font-bold text-white">
            {t.navOrder}
          </Link>
        </div>
      </div>
    </header>
  );
}
