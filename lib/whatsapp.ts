import type { Shop } from "./shop";
import type { Cart, PriceResult } from "./pricing";
import { formatRM } from "./money";
import { formatDay } from "./dates";

export type Customer = { name: string; phone: string; address: string; notes: string };
type Lang = "bm" | "en";

const L = {
  bm: {
    hi: "Assalamualaikum / Hi Reezky Kuih Chang! Saya nak tempah:",
    date: "Tarikh", order: "Pesanan", addon: "Tambahan", delivery: "Hantar", pickup: "Ambil sendiri",
    deliveryFee: "Caj hantar", tbc: "akan disahkan", total: "JUMLAH", name: "Nama", phone: "Telefon",
    address: "Alamat", notes: "Catatan", receipt: "Resit pembayaran dilampirkan di bawah.",
    receiptLater: "Saya akan bayar selepas caj hantar disahkan.", pieces: "biji",
  },
  en: {
    hi: "Hi Reezky Kuih Chang! I'd like to order:",
    date: "Date", order: "Order", addon: "Add-on", delivery: "Delivery", pickup: "Self-pickup",
    deliveryFee: "Delivery fee", tbc: "to be confirmed", total: "TOTAL", name: "Name", phone: "Phone",
    address: "Address", notes: "Notes", receipt: "Receipt attached below.",
    receiptLater: "I'll pay once the delivery fee is confirmed.", pieces: "pcs",
  },
};

export function buildMessage(args: {
  shop: Shop; lang: Lang; date: string; cart: Cart; price: PriceResult; customer: Customer;
}): string {
  const { shop, lang, date, cart, price, customer } = args;
  const t = L[lang];
  const out: string[] = [t.hi, "", `*${t.date}:* ${formatDay(date, lang)}`, "", `*${t.order}:*`];

  for (const l of price.lines) {
    const label = l.kind === "addon" ? `+ ${t.addon}: ${l.name[lang]} (${l.qty} ${t.pieces})` : `${l.name[lang]} x ${l.qty}`;
    out.push(`- ${label} = ${formatRM(l.totalSen)}`);
  }
  out.push("");

  const f = cart.fulfilment;
  if (f?.type === "delivery") {
    const area = shop.delivery.areas.find((a) => a.id === f.areaId);
    out.push(`*${t.delivery}:* ${area?.name[lang] ?? ""}`);
    out.push(`${t.deliveryFee}: ${price.deliverySen === null ? t.tbc : formatRM(price.deliverySen)}`);
  } else if (f?.type === "pickup") {
    out.push(`*${t.pickup}:* ${shop.pickup.location[lang]}`);
  }

  out.push(
    price.feeToBeConfirmed
      ? `*${t.total}:* ${formatRM(price.totalSen)} + ${t.deliveryFee.toLowerCase()} (${t.tbc})`
      : `*${t.total}:* ${formatRM(price.totalSen)}`,
  );
  out.push("", `*${t.name}:* ${customer.name.trim()}`, `*${t.phone}:* ${customer.phone.trim()}`);
  if (f?.type === "delivery") out.push(`*${t.address}:* ${customer.address.trim()}`);
  if (customer.notes.trim()) out.push(`*${t.notes}:* ${customer.notes.trim()}`);
  out.push("", price.feeToBeConfirmed ? t.receiptLater : t.receipt);
  return out.join("\n");
}

export const whatsappLink = (number: string, message: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
