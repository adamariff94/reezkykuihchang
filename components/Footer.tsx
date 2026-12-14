import Link from "next/link";
import { shop } from "@/lib/shop";
import Image from "next/image";
import { HalalStamp } from "./Brand";

export function Footer() {
  return (
    <footer className="champagne-bg-deep border-t-4 border-gold px-4 py-10 text-ink">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center">
        <Image src={shop.logoBadge} alt={`${shop.name} logo`} width={480} height={480} sizes="160px" className="h-40 w-40 drop-shadow-[0_6px_14px_rgba(92,23,23,.35)]" />
        <p>Homemade halal bakchang · {shop.city}</p>
        <HalalStamp label={shop.halalLabel} />
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a className="flex h-11 items-center rounded-full border-2 border-maroon/40 text-maroon px-4 font-bold" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">
            Instagram @{shop.instagram}
          </a>
          <a className="flex h-11 items-center rounded-full border-2 border-maroon/40 text-maroon px-4 font-bold" href={shop.facebook} target="_blank" rel="noopener">
            Facebook: {shop.facebookName}
          </a>
          <a className="flex h-11 items-center rounded-full border-2 border-maroon/40 text-maroon px-4 font-bold" href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener">
            WhatsApp {shop.whatsappDisplay}
          </a>
        </div>
        <p className="pt-2 text-sm opacity-70">
          <Link href="/privacy" className="underline">Privacy</Link> · © {shop.name}
        </p>
      </div>
    </footer>
  );
}
