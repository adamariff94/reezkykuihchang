import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { calculate, type Cart } from "../lib/pricing";
import { visibleDates, cutoffFor } from "../lib/dates";

// Test copy with every price filled, so tests don't depend on TODOs in shop.ts
const s = structuredClone(shop);
s.addons = [
  { id: "peanut", name: { bm: "Kacang", en: "Peanuts" }, price: 0.5 },
  { id: "saltedEgg", name: { bm: "Telur masin", en: "Salted egg" }, price: 1.5 },
];
s.duckRice = [{ ...shop.duckRice[0], price: 12 }];
s.delivery.areas = [
  { id: "near", name: { bm: "Dekat", en: "Near" }, fee: 5 },
  { id: "miri", name: { bm: "Miri", en: "Miri" }, fee: null },
];

const cart = (p: Partial<Cart>): Cart => ({ chang: {}, addons: {}, duckRice: {}, fulfilment: { type: "pickup" }, ...p });

describe("price calculator", () => {
  it("adds up chang", () => {
    const r = calculate(cart({ chang: { beef: 2, chicken: 3 } }), s);
    expect(r.itemsSen).toBe(2 * 700 + 3 * 600);
    expect(r.problems).toEqual([]);
  });

  it("needs at least 2 chang", () => {
    expect(calculate(cart({ chang: { beef: 1 } }), s).problems).toContain("minChang");
    expect(calculate(cart({ chang: { chicken: 1, beef: 1 } }), s).problems).not.toContain("minChang");
    expect(calculate(cart({}), s).problems).toContain("noItems");
  });

  it("applies the 2-chang minimum even with duck rice", () => {
    expect(calculate(cart({ duckRice: { duck: 2 } }), s).problems).toContain("minChang");
  });

  it("charges add-ons per piece without float errors", () => {
    const r = calculate(cart({ chang: { beef: 3 }, addons: { peanut: 3, saltedEgg: 1 } }), s);
    expect(r.itemsSen).toBe(2100 + 150 + 150);
  });

  it("blocks more add-ons than chang", () => {
    expect(calculate(cart({ chang: { beef: 2 }, addons: { peanut: 3 } }), s).problems).toContain("addonTooMany");
  });

  it("ignores items with no price yet", () => {
    const r = calculate(cart({ chang: { beef: 2 }, addons: { saltedEgg: 2 } }), shop);
    expect(r.itemsSen).toBe(1400);
  });

  it("adds the delivery fee for the area", () => {
    const r = calculate(cart({ chang: { beef: 2 }, fulfilment: { type: "delivery", areaId: "near" } }), s);
    expect(r.deliverySen).toBe(500);
    expect(r.totalSen).toBe(1900);
  });

  it("marks fee as to-be-confirmed for send-outs", () => {
    const r = calculate(cart({ chang: { beef: 2 }, fulfilment: { type: "delivery", areaId: "miri" } }), s);
    expect(r.feeToBeConfirmed).toBe(true);
    expect(r.totalSen).toBe(1400);
  });

  it("needs delivery or pickup, and an area for delivery", () => {
    expect(calculate(cart({ chang: { beef: 2 }, fulfilment: null }), s).problems).toContain("noFulfilment");
    expect(calculate(cart({ chang: { beef: 2 }, fulfilment: { type: "delivery", areaId: "" } }), s).problems).toContain("noFulfilment");
  });
});

describe("open-order dates", () => {
  const d = structuredClone(shop);
  d.openDates = [
    { date: "2026-12-11", cutoff: "2026-12-09 21:00" },
    { date: "2026-12-12", cutoff: "2026-12-09 21:00", soldOut: true },
    { date: "2026-12-19" }, // default: 9pm, 2 days before
  ];
  d.defaultCutoff = { daysBefore: 2, time: "21:00" };

  it("uses Kuching time for cut-offs", () => {
    expect(cutoffFor(d.openDates[0], d).toISOString()).toBe("2026-12-09T13:00:00.000Z");
    expect(cutoffFor(d.openDates[2], d).toISOString()).toBe("2026-12-17T13:00:00.000Z");
  });

  it("shows sold-out dates and hides dates past cut-off", () => {
    const before = visibleDates(d, new Date("2026-12-09T12:59:00Z"));
    expect(before.map((x) => [x.date, x.soldOut])).toEqual([["2026-12-11", false], ["2026-12-12", true], ["2026-12-19", false]]);
    const after = visibleDates(d, new Date("2026-12-09T13:01:00Z"));
    expect(after.map((x) => x.date)).toEqual(["2026-12-19"]);
  });
});
