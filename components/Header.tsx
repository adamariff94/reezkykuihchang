import Link from "next/link";
import { t } from "@/lib/copy";
import { shop } from "@/lib/shop";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-leaf/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-display text-lg font-extrabold text-leaf-dark">
          {shop.name}
        </Link>
        <Link href="/order" className="flex h-11 items-center rounded-full bg-chili px-5 font-bold text-white">
          {t.navOrder}
        </Link>
      </div>
    </header>
  );
}
