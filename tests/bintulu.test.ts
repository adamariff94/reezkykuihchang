import { describe, it, expect } from "vitest";
/* ---------------- Bintulu open order ---------------- */
import { bintuluShop, bintuluState, isBintuluOrder } from "../lib/bintulu";
import { calculate } from "../lib/pricing";
import { buildMessage } from "../lib/whatsapp";
import { shop as realShop } from "../lib/shop";
import { bookSettings as bs, repriceFromShop as reprice, websiteOrderProblem as problem, cleanOrder as clean } from "../lib/orderBook";

describe("Bintulu open order", () => {
  const bt = bintuluShop(realShop);
  const base = { ref: "RKC-0701-ABCD", date: "2027-01-07", area: "Bintulu: rider delivery", name: "A", phone: "0123456789", address: "Bintulu", notes: "", deliverySen: 0 };
  const order = (items: { name: string; qty: number; sen: number; kind: string }[], extra = {}) =>
    clean("RKC-0701-ABCD", { ...base, items, ...extra })!;

  it("switches by the clock: open, closed after Wed 6 Jan 5pm, off after Thu 7 Jan", () => {
    expect(bintuluState(new Date("2027-01-06T16:59:00+08:00"), realShop)).toBe("open");
    expect(bintuluState(new Date("2027-01-06T17:00:00+08:00"), realShop)).toBe("closed");
    expect(bintuluState(new Date("2027-01-08T00:00:01+08:00"), realShop)).toBe("off");
    expect(bintuluState(new Date("2026-12-21T10:00:00+08:00"), { ...realShop, bintulu: { ...realShop.bintulu, on: false } })).toBe("off");
  });

  it("prices: beef RM9, chicken RM8, +50 sen peanuts, +RM1 egg yolk, no delivery fee in the total", () => {
    const p = calculate({ chang: { "bt-beef": 1, "bt-chicken-peanut-egg": 1 }, duckRice: {}, areaId: "bt-rider" }, bt);
    expect(p.itemsSen).toBe(900 + 950);
    expect(p.totalSen).toBe(1850);
    expect(p.problems).toEqual([]);
    expect(calculate({ chang: { "bt-beef": 1 }, duckRice: {}, areaId: "bt-collect" }, bt).problems).toContain("minChang");
  });

  it("WhatsApp message says who pays the rider, and leaves out the address for self-collect", () => {
    const cart = { chang: { "bt-beef": 2 }, duckRice: {}, areaId: "bt-collect" };
    const msg = buildMessage({ shop: bt, date: "2027-01-07", cart, price: calculate(cart, bt), customer: { name: "A", phone: "012", address: "", notes: "" } });
    expect(msg).toContain("Bintulu Beef Chang x 2 = RM18.00");
    expect(msg).toContain("self-collect");
    expect(msg).not.toContain("*Address:*");
  });

  it("server: Bintulu orders are repriced from the Bintulu menu and accepted before the cut-off", () => {
    const o = order([{ name: "Bintulu Beef Chang", qty: 2, sen: 1, kind: "chang" }]);
    expect(isBintuluOrder(o, realShop)).toBe(true);
    const r = reprice(o, bt)!;
    expect(r.items[0].sen).toBe(1800);
    expect(r.deliverySen).toBeNull();
    expect(r.feeIncluded).toBeUndefined();
    expect(problem(r, bt, new Date("2027-01-05T12:00:00+08:00"))).toBeNull();
    expect(problem(r, bt, new Date("2027-01-07T09:00:00+08:00"))).toBe("date-closed");
  });

  it("server: Kuching prices can't be used for Bintulu, nor Bintulu items on a Kuching date", () => {
    const mixed = order([{ name: "Beef Chang", qty: 2, sen: 1400, kind: "chang" }]);
    expect(isBintuluOrder(mixed, realShop)).toBe(false);
    expect(reprice(mixed, realShop)).toBeNull(); // Bintulu area isn't a Kuching area
    const wrongDay = order([{ name: "Bintulu Beef Chang", qty: 2, sen: 1800, kind: "chang" }], { date: "2027-01-08" });
    expect(isBintuluOrder(wrongDay, realShop)).toBe(false);
    expect(reprice(wrongDay, realShop)).toBeNull();
  });

  it("order book gets the Bintulu day, menu and areas, marked for that day only", () => {
    const s = bs(realShop, new Date("2026-12-21T10:00:00+08:00"));
    const day = s.dates.find((d) => d.date === "2027-01-07")!;
    expect(day).toMatchObject({ open: true, label: "Bintulu" });
    expect(s.chang.filter((c) => "only" in c && c.only === "2027-01-07")).toHaveLength(8);
    expect(s.areas.find((a) => a.id === "bt-collect")).toMatchObject({ noFee: "Self-collect", only: "2027-01-07" });
    expect(s.dates.map((d) => d.date)).toEqual([...s.dates.map((d) => d.date)].sort());
  });
});
