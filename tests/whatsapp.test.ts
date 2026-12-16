import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { calculate, type Cart } from "../lib/pricing";
import { bookEntry, buildCustomMessage, buildMessage, makeOrderRef, whatsappLink } from "../lib/whatsapp";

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

  it("says 1 pc for a single add-on", () => {
    expect(msg({ ...delivery, addons: { peanut: 1 } })).toContain("+ Add-on: Ground peanuts (1 pc) = RM0.50");
  });

  it("has date, items, add-ons, area, total, details and receipt line", () => {
    const m = msg(delivery);
    expect(m).toContain("*Date:* Friday, 11 December 2026");
    expect(m).toContain("Beef Chang x 3 = RM21.00");
    expect(m).toContain("Chicken Chang x 2 = RM12.00");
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

  it("turns the order into an order-book entry", () => {
    const e = bookEntry({ shop: s, date: "2026-12-12", cart: delivery, price: calculate(delivery, s), customer, orderRef: "RKC-1212-7KQ4" });
    expect(e).toMatchObject({ ref: "RKC-1212-7KQ4", date: "2026-12-12", area: "Kuching Near", deliverySen: 500, name: "Ana", phone: "012-345 6789" });
    expect(e.items).toEqual([
      { name: "Beef Chang", qty: 3, sen: 2100, kind: "chang" },
      { name: "Chicken Chang", qty: 2, sen: 1200, kind: "chang" },
      { name: "Ground peanuts", qty: 2, sen: 100, kind: "addon" },
    ]);
    const miri = { ...delivery, areaId: "miri" };
    expect(bookEntry({ shop: s, date: "2026-12-12", cart: miri, price: calculate(miri, s), customer, orderRef: "RKC-1212-7KQ4" }).deliverySen).toBeNull();
  });

  it("builds a wa.me link with the text encoded", () => {
    const url = whatsappLink("60125850767", "Hi & *test*\nline 2");
    expect(url).toBe("https://wa.me/60125850767?text=Hi%20%26%20*test*%0Aline%202");
  });
});


describe("custom order message", () => {
  it("lists every detail the owners need", () => {
    const m = buildCustomMessage({ item: "Beef Chang (brown grass string)", qty: "30", date: "2027-01-09", occasion: "Event or gathering", area: "Kuching City A (within 10 km)", name: "Aina", phone: "012-345 6789", address: "Jalan Song", notes: "" });
    expect(m).toContain("*Beef Chang (brown grass string)*");
    expect(m).toContain("Quantity: 30");
    expect(m).toContain("Name: Aina");
    expect(m).toContain("Phone: 012-345 6789");
    expect(m).not.toContain("Notes:");
  });
});

describe("custom order message with payment", () => {
  const base = { item: "Beef Chang (brown grass string)", qty: "30", date: "2027-01-09", occasion: "", area: "Kuching City A (within 10 km)", name: "Aina", phone: "0123456789", address: "Jalan Song", notes: "" };
  it("shows the price, fee, total and receipt line", () => {
    const m = buildCustomMessage(base, { unitSen: 700, itemsSen: 21000, feeSen: 900, totalSen: 21900 });
    expect(m).toContain("Quantity: 30 x RM7.00 = RM210.00");
    expect(m).toContain("Delivery fee: RM9.00");
    expect(m).toContain("*TOTAL:* RM219.00");
    expect(m).toContain("Receipt attached below.");
  });
  it("asks to confirm the fee when the area has none", () => {
    const m = buildCustomMessage({ ...base, area: "Outside Kuching" }, { unitSen: 700, itemsSen: 21000, feeSen: null, totalSen: 21000 });
    expect(m).toContain("Delivery fee: to be confirmed");
    expect(m).toContain("*TOTAL:* RM210.00 + delivery");
    expect(m).not.toContain("Receipt attached");
  });
});
