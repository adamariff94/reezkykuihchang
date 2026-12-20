import type { Metadata } from "next";
import { BintuluOrder } from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "Bintulu open order",
  description: "Reezky Kuih Chang open order for Bintulu, flown by air from Kuching. Delivery or collection on Thursday, 7 January 2027. Pay by DuitNow QR and send your receipt on WhatsApp.",
  alternates: { canonical: "/bintulu" },
  // WhatsApp/Facebook link preview shows the poster
  openGraph: {
    type: "website", locale: "en_MY", siteName: "Reezky Kuih Chang", title: "Open order Bintulu | Reezky Kuih Chang",
    description: "Flown by air from Kuching. Delivery or collection in Bintulu on Thursday, 7 January 2027.",
    images: [{ url: "/images/bintulu-open-order.jpg", width: 1199, height: 1312, alt: "Reezky Kuih Chang open order Bintulu poster" }],
  },
};

export default function BintuluPage() {
  return <BintuluOrder />;
}
