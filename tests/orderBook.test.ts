import { describe, it, expect, beforeEach } from "vitest";
import { checkPasscode, cleanOrder, isSignedIn, sessionToken, validId } from "../lib/orderBook";

describe("order book passcode", () => {
  beforeEach(() => {
    process.env.ORDER_BOOK_PASSCODE = "chang2026";
  });

  it("accepts the right passcode only", () => {
    expect(checkPasscode("chang2026")).toBe(true);
    expect(checkPasscode(" chang2026 ")).toBe(true);
    expect(checkPasscode("chang2025")).toBe(false);
    expect(checkPasscode("")).toBe(false);
  });

  it("signs phones out when the passcode changes", () => {
    const token = sessionToken();
    expect(isSignedIn(token)).toBe(true);
    process.env.ORDER_BOOK_PASSCODE = "newcode99";
    expect(isSignedIn(token)).toBe(false);
  });

  it("stays locked when no passcode (or a too-short one) is set", () => {
    process.env.ORDER_BOOK_PASSCODE = "123";
    expect(checkPasscode("123")).toBe(false);
    expect(isSignedIn(sessionToken("123"))).toBe(false);
  });
});

describe("order checks", () => {
  const good = {
    ref: "RKC-1112-7KQ4", date: "2026-12-11", area: "Kuching", deliverySen: 500,
    items: [{ name: "Chang Daging", qty: 3, sen: 2100, kind: "chang" }, { name: "", qty: 2, sen: 1 }, { name: "x", qty: 0 }],
    name: "Ana", phone: "012", address: "No 1", notes: "", status: "paid", history: [{ s: "paid", at: "2026-12-10T01:00:00Z" }],
    createdAt: "2026-12-10T01:00:00Z", updatedAt: "2026-12-10T01:00:00Z", evil: "<script>", payAfterFee: true,
  };

  it("keeps known fields and drops empty items and unknown fields", () => {
    const o = cleanOrder("RKC-1112-7KQ4", good)!;
    expect(o.items).toHaveLength(1);
    expect(o.status).toBe("paid");
    expect(o.payAfterFee).toBe(true);
    expect("evil" in o).toBe(false);
  });

  it("rejects bad ids and dates, and fixes unknown statuses", () => {
    expect(cleanOrder("../hack", good)).toBeNull();
    expect(cleanOrder("ok-id", { ...good, date: "tomorrow" })).toBeNull();
    expect(cleanOrder("ok-id", { ...good, status: "hacked" })!.status).toBe("new");
    expect(validId("RKC-1112-7KQ4")).toBe(true);
  });

  it("keeps a to-be-confirmed delivery fee as null and trims long text", () => {
    const o = cleanOrder("ok-id", { ...good, deliverySen: null, address: "a".repeat(5000) })!;
    expect(o.deliverySen).toBeNull();
    expect(o.address).toHaveLength(600);
  });
});

import { bookSettings, repriceFromShop } from "../lib/orderBook";
import { shop } from "../lib/shop";

describe("order book uses shop.ts", () => {
  const base = cleanOrder("RKC-0201-ABCD", {
    date: "2027-01-02", area: "Kuching City A (within 10 km)", deliverySen: 1,
    items: [{ name: "Chang Daging", qty: 3, sen: 1, kind: "chang" }, { name: "Salted egg yolk", qty: 2, sen: 1, kind: "addon" }],
    name: "Ana", phone: "012", address: "No 1",
  })!;

  it("re-prices website orders from the menu", () => {
    const o = repriceFromShop(base)!;
    expect(o.items.map((i) => i.sen)).toEqual([2100, 200]);
    expect(o.deliverySen).toBe(900);
  });

  it("marks outside-Kuching orders as fee to confirm", () => {
    const o = repriceFromShop({ ...base, area: "Outside Kuching" })!;
    expect(o.deliverySen).toBeNull();
    expect(o.payAfterFee).toBe(true);
  });

  it("rejects unknown items, unknown areas and too many add-ons", () => {
    expect(repriceFromShop({ ...base, items: [{ name: "Gold bar", qty: 1, sen: 1, kind: "other" }] })).toBeNull();
    expect(repriceFromShop({ ...base, area: "Mars" })).toBeNull();
    expect(repriceFromShop({ ...base, items: [{ name: "Chang Ayam", qty: 1, sen: 600, kind: "chang" }, { name: "Ground peanuts", qty: 2, sen: 100, kind: "addon" }] })).toBeNull();
  });

  it("gives the page the menu, areas and January dates", () => {
    const s = bookSettings(shop, new Date("2026-12-14T00:00:00Z"));
    expect(s.chang.map((c) => c.sen)).toEqual([700, 600]);
    expect(s.addons.map((a) => a.sen)).toEqual([50, 100]);
    expect(s.areas.map((a) => a.sen)).toEqual([900, 1300, null]);
    expect(s.dates[0]).toMatchObject({ date: "2027-01-01", open: true });
    expect(s.dates).toHaveLength(10);
    const later = bookSettings(shop, new Date("2027-01-01T12:00:00Z"));
    expect(later.dates[0]).toMatchObject({ date: "2027-01-01", open: false });
  });
});
