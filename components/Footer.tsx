import Link from "next/link";
import { shop } from "@/lib/shop";
import { Wordmark, HalalStamp } from "./Brand";

export function Footer() {
  return (
    <footer className="leaf-bg-dark mt-14 border-t-4 border-gold px-4 py-10 text-cream">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
        <Wordmark light size="lg" />
        <p>Homemade halal bakchang · {shop.city}</p>
        <HalalStamp label={shop.halalLabel} />
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a className="flex h-11 items-center rounded-full border-2 border-cream/40 px-4 font-bold" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noopener">
            Instagram @{shop.instagram}
          </a>
          <a className="flex h-11 items-center rounded-full border-2 border-cream/40 px-4 font-bold" href={`https://wa.me/${shop.whatsapp}`} target="_blank" rel="noopener">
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
