import { describe, it, expect } from "vitest";
import { shop } from "../lib/shop";
import { customDateRange, isCustomDate, kuchingToday, visibleDates } from "../lib/dates";
import { websiteOrderProblem } from "../lib/orderBook";
import { monthGrid } from "../components/DatePicker";

// Kuching is UTC+8. 16:00 UTC is midnight in Kuching.
const justBeforeMidnight = new Date("2026-12-17T15:59:00Z"); // Thu 17 Dec, 11:59pm Kuching
const justAfterMidnight = new Date("2026-12-17T16:30:00Z"); // Fri 18 Dec, 12:30am Kuching

describe("dates follow Kuching time, not UTC", () => {
  it("today flips at midnight in Kuching", () => {
    expect(kuchingToday(justBeforeMidnight)).toBe("2026-12-17");
    expect(kuchingToday(justAfterMidnight)).toBe("2026-12-18"); // UTC is still the 17th
  });

  it("custom orders: earliest day is 3 days after Kuching's today", () => {
    expect(customDateRange(shop, justBeforeMidnight).min).toBe("2026-12-20");
    expect(customDateRange(shop, justAfterMidnight).min).toBe("2026-12-21");
    expect(isCustomDate("2026-12-20", shop, justAfterMidnight)).toBe(false);
    expect(isCustomDate("2026-12-17", shop, justAfterMidnight)).toBe(false); // past days never allowed
    expect(isCustomDate("2026-12-21", shop, justAfterMidnight)).toBe(true);
  });

  it("server rejects a custom order for a day that's too soon once midnight passes", () => {
    const o = (date: string) => ({ id: "RKC-2112-ABCD", ref: "RKC-2112-ABCD", date, items: [{ name: "Beef Chang (brown grass string)", qty: 15, sen: 10500, kind: "other" as const }], area: "x", deliverySen: null, name: "A", phone: "0123456789", address: "a", notes: "", status: "new" as const, createdAt: "", updatedAt: "", history: [] });
    // 2 hours of grace (for a page opened just before) still counts from Kuching time
    expect(websiteOrderProblem(o("2026-12-21"), shop, justAfterMidnight)).toBeNull();
    expect(websiteOrderProblem(o("2026-12-16"), shop, justAfterMidnight)).toBe("date-closed");
    const twoDaysLater = new Date("2026-12-19T18:30:00Z"); // Sun 20 Dec, 2:30am Kuching
    expect(websiteOrderProblem(o("2026-12-21"), shop, twoDaysLater)).toBe("date-closed");
  });

  it("pre-order dates close at 5pm Kuching the day before", () => {
    const s = structuredClone(shop);
    s.openDates = [{ date: "2027-01-01" }];
    expect(visibleDates(s, new Date("2026-12-31T08:59:00Z")).map((d) => d.date)).toEqual(["2027-01-01"]); // 4:59pm Kuching
    expect(visibleDates(s, new Date("2026-12-31T09:01:00Z"))).toEqual([]); // 5:01pm Kuching
  });
});

describe("custom-order calendar", () => {
  it("lays out a month Monday-first", () => {
    const dec = monthGrid(2026, 11); // 1 Dec 2026 is a Tuesday
    expect(dec[0]).toBeNull();
    expect(dec[1]).toBe("2026-12-01");
    expect(dec.filter(Boolean)).toHaveLength(31);
    expect(monthGrid(2027, 1).filter(Boolean)).toHaveLength(28);
  });
});
