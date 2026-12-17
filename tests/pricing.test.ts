import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { calculate, type Cart } from "../lib/pricing";
import { visibleDates, cutoffFor, upcomingWeekends } from "../lib/dates";

// Test copy with every price filled, so tests don't depend on TODOs in shop.ts
const s = structuredClone(shop);
s.duckRice = [{ ...shop.duckRice[0], price: 12 }];
s.delivery.areas = [
  { id: "near", name: "Near", fee: 5 },
  { id: "miri", name: "Miri", fee: null },
];

const cart = (p: Partial<Cart>): Cart => ({ chang: {}, duckRice: {}, areaId: "near", ...p });

describe("price calculator", () => {
  it("adds up chang", () => {
    const r = calculate(cart({ chang: { beef: 2, chicken: 3 } }), s);
    expect(r.itemsSen).toBe(2 * 700 + 3 * 600);
    expect(r.totalSen).toBe(2 * 700 + 3 * 600 + 500); // + the "near" area's delivery fee
    expect(r.problems).toEqual([]);
  });

  it("needs at least 2 chang", () => {
    expect(calculate(cart({ chang: { beef: 1 } }), s).problems).toContain("minChang");
    expect(calculate(cart({ chang: { chicken: 1, beef: 1 } }), s).problems).not.toContain("minChang");
    expect(calculate(cart({}), s).problems).toContain("noItems");
  });

  it("applies the 2-chang minimum even with other items", () => {
    expect(calculate(cart({ duckRice: { [s.duckRice[0].id]: 2 } }), s).problems).toContain("minChang");
  });

  it("prices all 8 menu items without float errors", () => {
    const all = { beef: 1, "beef-peanut": 1, "beef-egg": 1, "beef-peanut-egg": 1, chicken: 1, "chicken-peanut": 1, "chicken-egg": 1, "chicken-peanut-egg": 1 };
    const r = calculate(cart({ chang: all }), s);
    expect(r.lines.map((l) => l.unitSen)).toEqual([700, 750, 800, 850, 600, 650, 700, 750]);
    expect(r.itemsSen).toBe(5800);
    expect(r.changCount).toBe(8);
    expect(calculate(cart({ chang: { "beef-peanut-egg": 3 } }), s).itemsSen).toBe(2550);
  });

  it("menu prices are the base price plus peanuts RM0.50 and salted egg yolk RM1.00", () => {
    const base = { beef: 7, chicken: 6 } as Record<string, number>;
    for (const c of shop.chang) {
      const extra = (c.id.includes("peanut") ? 0.5 : 0) + (c.id.includes("egg") ? 1 : 0);
      expect(c.price).toBe(base[c.group] + extra);
    }
    expect(shop.chang).toHaveLength(8);
  });

  it("the 2-chang minimum counts every filling together", () => {
    expect(calculate(cart({ chang: { "beef-egg": 1 } }), s).problems).toContain("minChang");
    expect(calculate(cart({ chang: { "beef-egg": 1, "chicken-peanut": 1 } }), s).problems).toEqual([]);
  });

  it("adds the area's delivery fee to the total; areas without a fee are settled on WhatsApp", () => {
    const r = calculate(cart({ chang: { beef: 2 }, areaId: "near" }), s);
    expect(r.deliverySen).toBe(500);
    expect(r.totalSen).toBe(1900);
    expect(r.feeToBeConfirmed).toBe(false);
    const far = calculate(cart({ chang: { beef: 2 }, areaId: "miri" }), s);
    expect(far.totalSen).toBe(1400);
    expect(far.feeToBeConfirmed).toBe(true);
  });

  it("needs a delivery area", () => {
    expect(calculate(cart({ chang: { beef: 2 }, areaId: "" }), s).problems).toContain("noArea");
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
  d.weekends = { on: false, weeksAhead: 4 };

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

describe("weekend pre-orders", () => {
  const w = structuredClone(shop);
  w.weekends = { on: true, weeksAhead: 2 };
  w.openDates = [];
  w.closedDates = [];
  w.defaultCutoff = { daysBefore: 2, time: "21:00" };

  it("lists every Saturday and Sunday ahead, in Kuching time", () => {
    // Thu 10 Dec 2026, 10:30pm in Kuching (14:30 UTC)
    expect(upcomingWeekends(new Date("2026-12-10T14:30:00Z"), 2)).toEqual(["2026-12-12", "2026-12-13", "2026-12-19", "2026-12-20"]);
    // 11pm UTC Sat 12 Dec is already Sun 13 Dec in Kuching
    expect(upcomingWeekends(new Date("2026-12-12T23:00:00Z"), 1)).toEqual(["2026-12-13", "2026-12-19"]);
  });

  it("hides weekends past their cut-off, so the next ones show", () => {
    // Thu 10 Dec 10:30pm: Sat 12 closed at Thu 9pm; Sun 13 closes Fri 9pm
    expect(visibleDates(w, new Date("2026-12-10T14:30:00Z")).map((x) => x.date)).toEqual(["2026-12-13", "2026-12-19", "2026-12-20"]);
  });

  it("skips closed dates, adds extra dates, and lets a listed date mark a weekend sold out", () => {
    const c = structuredClone(w);
    c.closedDates = ["2026-12-19"];
    c.openDates = [{ date: "2026-12-17" }, { date: "2026-12-20", soldOut: true }];
    const v = visibleDates(c, new Date("2026-12-10T10:00:00Z"));
    expect(v.map((x) => [x.date, x.soldOut])).toEqual([
      ["2026-12-12", false], ["2026-12-13", false], ["2026-12-17", false], ["2026-12-20", true],
    ]);
  });
});
