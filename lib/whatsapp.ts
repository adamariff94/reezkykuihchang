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
  out.push(
    price.deliverySen === null
      ? `Delivery fee: to be confirmed on WhatsApp before sending out`
      : `Delivery fee: ${formatRM(price.deliverySen)} (included in total)`,
  );
  out.push(`*TOTAL (paid now):* ${formatRM(price.totalSen)}`);
  out.push("", `*Name:* ${customer.name.trim()}`, `*Phone:* ${customer.phone.trim()}`);
  out.push(`*Address:* ${customer.address.trim()}`);
  if (customer.notes.trim()) out.push(`*Notes:* ${customer.notes.trim()}`);
  out.push("", "Receipt attached below.");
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

/** A custom order, as the order book stores it (custom items are priced per piece from shop.ts on the server). */
export function customBookEntry(o: CustomOrder, ref: string, unitSen: number) {
  const qty = Math.floor(Number(o.qty)) || 0;
  const notes = [o.occasion && `Custom order · ${o.occasion}`, !o.occasion && "Custom order", o.notes.trim()].filter(Boolean).join(". ");
  return {
    ref, date: o.date, area: o.area, deliverySen: null,
    items: [{ name: o.item, qty, sen: qty * unitSen, kind: "other" }],
    name: o.name.trim(), phone: o.phone.trim(), address: o.address.trim(), notes,
  };
}

/** The same order, as the owners' order book stores it. Sent when the customer taps "Send on WhatsApp". */
export function bookEntry(args: { shop: Shop; date: string; cart: Cart; price: PriceResult; customer: Customer; orderRef: string }) {
  const { shop, date, cart, price, customer, orderRef } = args;
  return {
    ref: orderRef,
    date,
    items: price.lines.map((l) => ({ name: l.name, qty: l.qty, sen: l.totalSen, kind: l.kind === "duck" ? "other" : l.kind })),
    area: shop.delivery.areas.find((a) => a.id === cart.areaId)?.name ?? "",
    deliverySen: price.deliverySen,
    feeIncluded: price.deliverySen !== null,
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
export type CustomPricing = { unitSen: number; itemsSen: number; totalSen: number };
export function buildCustomMessage(o: CustomOrder, pr?: CustomPricing, ref?: string): string {
  const lines = [
    `Hi Reezky Kuih Chang, I'd like a custom order:`,
    ...(ref ? [`*Order ref:* ${ref}`] : []),
    `*${o.item}*`,
    ``,
    pr ? `Quantity: ${o.qty} x ${formatRM(pr.unitSen)} = ${formatRM(pr.itemsSen)}` : `Quantity: ${o.qty}`,
    `Date needed: ${o.date ? formatDay(o.date) : ""}`,
    ...(o.occasion ? [`Occasion: ${o.occasion}`] : []),
    `Delivery area: ${o.area}`,
    ...(pr ? [`Delivery fee: by Grab, to be confirmed on WhatsApp before sending out`, `*TOTAL (paid now):* ${formatRM(pr.totalSen)}`] : []),
    ``,
    `Name: ${o.name}`,
    `Phone: ${o.phone}`,
    `Address: ${o.address}`,
  ];
  if (o.notes.trim()) lines.push(`Notes: ${o.notes.trim()}`);
  lines.push(``, !pr ? `Please let me know the price and availability. Thank you!` : `Receipt attached below.`);
  return lines.join("\n");
}
