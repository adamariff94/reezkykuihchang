import type { Shop } from "./shop";
import type { Cart, PriceResult } from "./pricing";
import { formatRM } from "./money";
import { formatDay } from "./dates";

export type Customer = { name: string; phone: string; address: string; notes: string };

/** The pre-filled WhatsApp order message the owners receive. */
export function buildMessage(args: {
  shop: Shop;
  date: string;
  cart: Cart;
  price: PriceResult;
  customer: Customer;
  /** Order reference, e.g. RKC-1112-7KQ4. Lets the owners and the customer refer to one order. */
  orderRef?: string;
}): string {
  const { shop, date, cart, price, customer, orderRef } = args;
  const out: string[] = ["Hi Reezky Kuih Chang! I'd like to order:", ""];
  if (orderRef) out.push(`*Order ref:* ${orderRef}`);
  out.push(`*Date:* ${formatDay(date)}`, "", "*Order:*");

  for (const l of price.lines) {
    const label = l.kind === "addon" ? `+ Add-on: ${l.name} (${l.qty} ${l.qty === 1 ? "pc" : "pcs"})` : `${l.name} x ${l.qty}`;
    out.push(`- ${label} = ${formatRM(l.totalSen)}`);
  }
  out.push("");

  const area = shop.delivery.areas.find((a) => a.id === cart.areaId);
  out.push(`*Delivery:* ${area?.name ?? ""}`);
  out.push(`Delivery fee: ${price.deliverySen === null ? "to be confirmed" : formatRM(price.deliverySen)}`);

  out.push(
    price.feeToBeConfirmed
      ? `*TOTAL:* ${formatRM(price.totalSen)} + delivery fee (to be confirmed)`
      : `*TOTAL:* ${formatRM(price.totalSen)}`,
  );
  out.push("", `*Name:* ${customer.name.trim()}`, `*Phone:* ${customer.phone.trim()}`);
  out.push(`*Address:* ${customer.address.trim()}`);
  if (customer.notes.trim()) out.push(`*Notes:* ${customer.notes.trim()}`);
  out.push("", price.feeToBeConfirmed ? "I'll pay once the delivery fee is confirmed." : "Receipt attached below.");
  return out.join("\n");
}

/** RKC-DDMM-XXXX: delivery day and month, then 4 easy-to-read characters (no 0/O, 1/I). */
const REF_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function makeOrderRef(date: string, rand: () => number = Math.random): string {
  const [, m, d] = date.split("-");
  let code = "";
  for (let i = 0; i < 4; i++) code += REF_CHARS[Math.floor(rand() * REF_CHARS.length)];
  return `RKC-${d}${m}-${code}`;
}

export const whatsappLink = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

/** The same order, as the owners' order book stores it. Sent when the customer taps "Send on WhatsApp". */
export function bookEntry(args: { shop: Shop; date: string; cart: Cart; price: PriceResult; customer: Customer; orderRef: string }) {
  const { shop, date, cart, price, customer, orderRef } = args;
  return {
    ref: orderRef,
    date,
    items: price.lines.map((l) => ({ name: l.name, qty: l.qty, sen: l.totalSen, kind: l.kind === "duck" ? "other" : l.kind })),
    area: shop.delivery.areas.find((a) => a.id === cart.areaId)?.name ?? "",
    deliverySen: price.deliverySen,
    name: customer.name.trim(),
    phone: customer.phone.trim(),
    address: customer.address.trim(),
    notes: customer.notes.trim(),
  };
}

/** Custom-order enquiry (custom-order cards). Filled from the short form on the site. */
export type CustomOrder = {
  item: string; qty: string; date: string; occasion: string; area: string;
  name: string; phone: string; address: string; notes: string;
};
export type CustomPricing = { unitSen: number; itemsSen: number; feeSen: number | null; totalSen: number };
export function buildCustomMessage(o: CustomOrder, pr?: CustomPricing): string {
  const lines = [
    `Hi Reezky Kuih Chang, I'd like a custom order:`,
    `*${o.item}*`,
    ``,
    pr ? `Quantity: ${o.qty} x ${formatRM(pr.unitSen)} = ${formatRM(pr.itemsSen)}` : `Quantity: ${o.qty}`,
    `Date needed: ${o.date ? formatDay(o.date) : ""}`,
    `Occasion: ${o.occasion}`,
    `Delivery area: ${o.area}`,
    ...(pr ? [pr.feeSen === null ? `Delivery fee: to be confirmed` : `Delivery fee: ${formatRM(pr.feeSen)}`, `*TOTAL:* ${formatRM(pr.totalSen)}${pr.feeSen === null ? " + delivery" : ""}`] : []),
    ``,
    `Name: ${o.name}`,
    `Phone: ${o.phone}`,
    `Address: ${o.address}`,
  ];
  if (o.notes.trim()) lines.push(`Notes: ${o.notes.trim()}`);
  lines.push(``, !pr ? `Please let me know the price and availability. Thank you!` : pr.feeSen === null ? `Please confirm the delivery fee and I'll pay. Thank you!` : `Receipt attached below.`);
  return lines.join("\n");
}
