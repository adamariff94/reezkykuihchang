import Link from "next/link";
import { t } from "@/lib/copy";
import { Wordmark } from "./Brand";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b-4 border-gold bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
        <Link href="/">
          <Wordmark />
        </Link>
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Main">
          {t.nav.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 font-bold text-leaf-dark hover:bg-leaf/10">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/order" className="flex h-11 items-center rounded-full bg-chili px-5 font-extrabold text-white shadow-[0_3px_0_#8e1b1b]">
          {t.navOrder}
        </Link>
      </div>
    </header>
  );
}
