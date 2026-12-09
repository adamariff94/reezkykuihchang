import type { Shop } from "./shop";
import type { Cart, PriceResult } from "./pricing";
import { formatRM } from "./money";
import { formatDay } from "./dates";

export type Customer = { name: string; phone: string; address: string; notes: string };

/** The pre-filled WhatsApp order message the owners receive. */
export function buildMessage(args: { shop: Shop; date: string; cart: Cart; price: PriceResult; customer: Customer }): string {
  const { shop, date, cart, price, customer } = args;
  const out: string[] = ["Hi Reezky Kuih Chang! I'd like to order:", "", `*Date:* ${formatDay(date)}`, "", "*Order:*"];

  for (const l of price.lines) {
    const label = l.kind === "addon" ? `+ Add-on: ${l.name} (${l.qty} pcs)` : `${l.name} x ${l.qty}`;
    out.push(`- ${label} = ${formatRM(l.totalSen)}`);
  }
  out.push("");

  const f = cart.fulfilment;
  if (f?.type === "delivery") {
    const area = shop.delivery.areas.find((a) => a.id === f.areaId);
    out.push(`*Delivery:* ${area?.name ?? ""}`);
    out.push(`Delivery fee: ${price.deliverySen === null ? "to be confirmed" : formatRM(price.deliverySen)}`);
  } else if (f?.type === "pickup") {
    out.push(`*Self-pickup:* ${shop.pickup.location}`);
  }

  out.push(
    price.feeToBeConfirmed
      ? `*TOTAL:* ${formatRM(price.totalSen)} + delivery fee (to be confirmed)`
      : `*TOTAL:* ${formatRM(price.totalSen)}`,
  );
  out.push("", `*Name:* ${customer.name.trim()}`, `*Phone:* ${customer.phone.trim()}`);
  if (f?.type === "delivery") out.push(`*Address:* ${customer.address.trim()}`);
  if (customer.notes.trim()) out.push(`*Notes:* ${customer.notes.trim()}`);
  out.push("", price.feeToBeConfirmed ? "I'll pay once the delivery fee is confirmed." : "Receipt attached below.");
  return out.join("\n");
}

export const whatsappLink = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
