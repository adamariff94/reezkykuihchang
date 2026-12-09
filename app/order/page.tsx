import type { Metadata } from "next";
import { OrderForm } from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "Order",
  description: "Order halal bakchang from Reezky Kuih Chang. Pick a date, choose your chang, pay by DuitNow QR and send your receipt on WhatsApp.",
  alternates: { canonical: "/order" },
};

export default function OrderPage() {
  return <OrderForm />;
}
