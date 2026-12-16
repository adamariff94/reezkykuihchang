import Link from "next/link";
import { t } from "@/lib/copy";
import Image from "next/image";
import { shop } from "@/lib/shop";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b-4 border-gold bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
        <Link href="/" aria-label={`${shop.name}, home`}>
          <Image src={shop.logoMain} alt={shop.name} width={1000} height={782} priority sizes="80px" className="h-12 w-auto" />
        </Link>
        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Main">
          {t.nav.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 font-bold text-maroon-dark transition-colors hover:bg-maroon/10">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/order" className="press btn-shine flex h-11 items-center rounded-full bg-chili px-5 font-extrabold text-white shadow-[0_3px_0_#8e1b1b]">
          {t.navOrder}
        </Link>
      </div>
      {/* Gold string that grows across as you read down the page */}
      <span data-scroll-progress aria-hidden="true" className="absolute inset-x-0 -bottom-1 h-1 origin-left scale-x-0 bg-gradient-to-r from-maroon via-gold to-[#f2b632]" />
    </header>
  );
}
