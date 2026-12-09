import type { Metadata } from "next";
import { OrderForm } from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "Tempah / Order",
  description: "Tempah bakchang halal Reezky Kuih Chang. Pilih tarikh, pilih chang, bayar DuitNow QR, hantar resit di WhatsApp.",
  alternates: { canonical: "/order" },
};

export default function OrderPage() {
  return <OrderForm />;
}
