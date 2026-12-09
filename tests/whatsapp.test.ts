import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { calculate, type Cart } from "../lib/pricing";
import { buildMessage, makeOrderRef, whatsappLink } from "../lib/whatsapp";

const s = structuredClone(shop);
s.delivery.areas = [
  { id: "near", name: "Kuching Near", fee: 5 },
  { id: "miri", name: "Send-out to Miri", fee: null },
];
const customer = { name: " Ana ", phone: "012-345 6789", address: "No 1, Jalan Song", notes: "For a party" };

function msg(c: Cart) {
  return buildMessage({ shop: s, date: "2026-12-11", cart: c, price: calculate(c, s), customer });
}

describe("WhatsApp message", () => {
  const delivery: Cart = { chang: { beef: 3, chicken: 2 }, addons: { peanut: 2 }, duckRice: {}, areaId: "near" };

  it("has date, items, add-ons, area, total, details and receipt line", () => {
    const m = msg(delivery);
    expect(m).toContain("*Date:* Friday, 11 December 2026");
    expect(m).toContain("Chang Daging x 3 = RM21.00");
    expect(m).toContain("Chang Ayam x 2 = RM12.00");
    expect(m).toContain("+ Add-on: Ground peanuts (2 pcs) = RM1.00");
    expect(m).toContain("*Delivery:* Kuching Near");
    expect(m).toContain("Delivery fee: RM5.00");
    expect(m).toContain("*TOTAL:* RM39.00");
    expect(m).toContain("*Name:* Ana");
    expect(m).toContain("*Phone:* 012-345 6789");
    expect(m).toContain("*Address:* No 1, Jalan Song");
    expect(m).toContain("*Notes:* For a party");
    expect(m).toContain("Receipt attached below.");
  });


  it("says fee to be confirmed for send-outs", () => {
    const m = msg({ ...delivery, areaId: "miri" });
    expect(m).toContain("RM34.00 + delivery fee (to be confirmed)");
    expect(m).toContain("I'll pay once the delivery fee is confirmed.");
  });

  it("adds the order ref near the top when given", () => {
    const c = delivery;
    const m = buildMessage({ shop: s, date: "2026-12-11", cart: c, price: calculate(c, s), customer, orderRef: "RKC-1112-7KQ4" });
    expect(m.split("\n")[2]).toBe("*Order ref:* RKC-1112-7KQ4");
    expect(msg(c)).not.toContain("Order ref");
  });

  it("makes refs as RKC-DDMM-XXXX with easy-to-read characters", () => {
    expect(makeOrderRef("2026-12-11", () => 0)).toBe("RKC-1112-2222");
    for (let i = 0; i < 50; i++) expect(makeOrderRef("2026-12-12")).toMatch(/^RKC-1212-[2-9A-HJ-NP-Z]{4}$/);
  });

  it("builds a wa.me link with the text encoded", () => {
    const url = whatsappLink("60125850767", "Hi & *test*\nline 2");
    expect(url).toBe("https://wa.me/60125850767?text=Hi%20%26%20*test*%0Aline%202");
  });
});
