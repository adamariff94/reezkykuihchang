import { HomeContent } from "@/components/HomeContent";
import { shop } from "@/lib/shop";

// Tells Google this is a local food business (helps "bakchang halal Kuching" searches).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  name: shop.name,
  url: shop.siteUrl,
  servesCuisine: "Bakchang (kuih chang), Malaysian",
  telephone: `+${shop.whatsapp}`,
  address: { "@type": "PostalAddress", addressLocality: "Kuching", addressRegion: "Sarawak", addressCountry: "MY" },
  sameAs: [`https://instagram.com/${shop.instagram}`],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeContent />
    </>
  );
}
