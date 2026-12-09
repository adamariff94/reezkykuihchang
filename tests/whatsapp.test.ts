import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { calculate, type Cart } from "../lib/pricing";
import { buildMessage, whatsappLink } from "../lib/whatsapp";

const s = structuredClone(shop);
s.delivery.areas = [
  { id: "near", name: { bm: "Kuching Dekat", en: "Kuching Near" }, fee: 5 },
  { id: "miri", name: { bm: "Hantar ke Miri", en: "Send-out to Miri" }, fee: null },
];
const customer = { name: " Ana ", phone: "012-345 6789", address: "No 1, Jalan Song", notes: "Untuk majlis" };

function msg(c: Cart, lang: "bm" | "en" = "bm") {
  return buildMessage({ shop: s, lang, date: "2026-12-11", cart: c, price: calculate(c, s), customer });
}

describe("WhatsApp message", () => {
  const delivery: Cart = { chang: { beef: 3, chicken: 2 }, addons: { peanut: 2 }, duckRice: {}, fulfilment: { type: "delivery", areaId: "near" } };

  it("has date, items, add-ons, area, total, details and receipt line", () => {
    const m = msg(delivery);
    expect(m).toContain("11 Disember 2026");
    expect(m).toContain("Chang Daging x 3 = RM21.00");
    expect(m).toContain("Chang Ayam x 2 = RM12.00");
    expect(m).toContain("Kacang tumbuk (2 biji) = RM1.00");
    expect(m).toContain("*Hantar:* Kuching Dekat");
    expect(m).toContain("Caj hantar: RM5.00");
    expect(m).toContain("*JUMLAH:* RM39.00");
    expect(m).toContain("*Nama:* Ana");
    expect(m).toContain("*Telefon:* 012-345 6789");
    expect(m).toContain("*Alamat:* No 1, Jalan Song");
    expect(m).toContain("*Catatan:* Untuk majlis");
    expect(m).toContain("Resit pembayaran dilampirkan di bawah.");
  });

  it("works in English", () => {
    const m = msg(delivery, "en");
    expect(m).toContain("Friday, 11 December 2026");
    expect(m).toContain("*TOTAL:* RM39.00");
    expect(m).toContain("Receipt attached below.");
  });

  it("leaves out address for pickup", () => {
    const m = msg({ ...delivery, fulfilment: { type: "pickup" } });
    expect(m).toContain("*Ambil sendiri:*");
    expect(m).not.toContain("Alamat");
    expect(m).toContain("*JUMLAH:* RM34.00");
  });

  it("says fee to be confirmed for send-outs", () => {
    const m = msg({ ...delivery, fulfilment: { type: "delivery", areaId: "miri" } });
    expect(m).toContain("RM34.00 + caj hantar (akan disahkan)");
    expect(m).toContain("Saya akan bayar selepas caj hantar disahkan.");
  });

  it("builds a wa.me link with the text encoded", () => {
    const url = whatsappLink("60125850767", "Hi & *test*\nline 2");
    expect(url).toBe("https://wa.me/60125850767?text=Hi%20%26%20*test*%0Aline%202");
  });
});
