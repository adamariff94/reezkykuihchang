import { describe, it, expect, beforeEach } from "vitest";
import { SESSION_DAYS, checkPasscode, cleanOrder, fromOwnSite, isSignedIn, sessionToken, validId } from "../lib/orderBook";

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

  it("signs phones out after SESSION_DAYS and rejects made-up cookies", () => {
    const now = Date.now();
    const token = sessionToken(undefined, now);
    expect(isSignedIn(token, now + (SESSION_DAYS - 1) * 86400_000)).toBe(true);
    expect(isSignedIn(token, now + (SESSION_DAYS + 1) * 86400_000)).toBe(false);
    const [issued] = token.split(".");
    expect(isSignedIn(`${issued}.forged`)).toBe(false);
    expect(isSignedIn(`${(parseInt(issued, 36) + 999).toString(36)}.${token.split(".")[1]}`)).toBe(false);
    expect(isSignedIn("")).toBe(false);
    expect(isSignedIn(`${token}.x`)).toBe(false);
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
    items: [{ name: "Beef Chang", qty: 3, sen: 2100, kind: "chang" }, { name: "", qty: 2, sen: 1 }, { name: "x", qty: 0 }],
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
import { toSen } from "../lib/money";

describe("order book uses shop.ts", () => {
  const base = cleanOrder("RKC-0201-ABCD", {
    date: "2027-01-02", area: "Kuching City A (within 10 km)", deliverySen: 1,
    items: [{ name: "Beef Chang", qty: 3, sen: 1, kind: "chang" }, { name: "Chicken Chang with Ground Peanuts & Salted Egg Yolk", qty: 2, sen: 1, kind: "chang" }],
    name: "Ana", phone: "012", address: "No 1",
  })!;

  it("re-prices website orders from the menu", () => {
    const o = repriceFromShop(base)!;
    expect(o.items.map((i) => i.sen)).toEqual([2100, 1500]);
  });

  it("pre-orders get the area's delivery fee from shop.ts, inside the total", () => {
    const o = repriceFromShop({ ...base, deliverySen: 1 })!;
    expect(o.deliverySen).toBe(toSen(shop.delivery.areas.find((a) => a.name === base.area)!.fee as number));
    expect(o.feeIncluded).toBe(true);
    const out = repriceFromShop({ ...base, area: "Outside Kuching", feeIncluded: true })!;
    expect(out.deliverySen).toBeNull();
    expect(out.feeIncluded).toBeUndefined();
  });

  it("rejects unknown items, unknown areas and the old add-ons", () => {
    expect(repriceFromShop({ ...base, items: [{ name: "Gold bar", qty: 1, sen: 1, kind: "other" }] })).toBeNull();
    expect(repriceFromShop({ ...base, area: "Mars" })).toBeNull();
    expect(repriceFromShop({ ...base, items: [{ name: "Chicken Chang", qty: 1, sen: 600, kind: "chang" }, { name: "Ground peanuts", qty: 2, sen: 100, kind: "addon" }] })).toBeNull();
  });

  it("gives the page the menu, areas and January dates", () => {
    const s = bookSettings(shop, new Date("2026-12-14T00:00:00Z"));
    // Kuching menu and areas (Bintulu ones are marked "only", tested in bintulu.test.ts)
    expect(s.chang.filter((c) => !("only" in c)).map((c) => c.sen)).toEqual([700, 750, 800, 850, 600, 650, 700, 750]);
    expect(s.addons).toEqual([]);
    expect(s.areas.filter((a) => !("only" in a)).map((a) => a.sen)).toEqual([900, 1300, null]);
    expect(s.dates[0]).toMatchObject({ date: "2027-01-01", open: true });
    expect(s.dates).toHaveLength(11); // 10 Kuching dates + Bintulu Thu 7 Jan
    const later = bookSettings(shop, new Date("2027-01-01T12:00:00Z"));
    expect(later.dates[0]).toMatchObject({ date: "2027-01-01", open: false });
  });
});

import { customBookEntry } from "../lib/whatsapp";

describe("custom orders go into the order book", () => {
  const form = { item: "Beef Chang (brown grass string)", qty: "50", date: "2027-01-09", occasion: "Event", area: "Kuching City B (10 to 25 km)", name: "Aina", phone: "0123456789", address: "Jalan Song", notes: "Office party" };
  it("is accepted and re-priced per piece from shop.ts, Grab fee to set", () => {
    const raw = cleanOrder("RKC-0901-ABCD", { ...customBookEntry(form, "RKC-0901-ABCD", 1), status: "new" })!;
    const o = repriceFromShop(raw)!;
    expect(o.items).toEqual([{ name: "Beef Chang (brown grass string)", qty: 50, sen: 35000, kind: "other" }]);
    expect(o.deliverySen).toBeNull();
    expect(o.notes).toBe("Custom order · Event. Office party");
  });
  it("lists the custom items in the book's menu", () => {
    expect(bookSettings(shop, new Date("2026-12-14T00:00:00Z")).others.map((x) => x.sen)).toEqual([700, 600]);
  });
});

import { websiteOrderProblem } from "../lib/orderBook";
import { visibleDates } from "../lib/dates";
describe("website order checks", () => {
  const now = new Date("2026-12-20T00:00:00Z");
  const open = visibleDates(shop, now)[0].date;
  const mk = (date: string, items: { name: string; qty: number; sen: number; kind: "chang" | "addon" | "other" }[]) =>
    ({ id: "RKC-0101-ABCD", ref: "RKC-0101-ABCD", date, items, area: "x", deliverySen: null, name: "A", phone: "0123456789", address: "a", notes: "", status: "new" as const, createdAt: "", updatedAt: "", history: [] });
  it("accepts an open date with 2 chang", () => {
    expect(websiteOrderProblem(mk(open, [{ name: "Beef Chang", qty: 2, sen: 1400, kind: "chang" }]), shop, now)).toBeNull();
  });
  it("rejects a closed or unknown date", () => {
    expect(websiteOrderProblem(mk("2026-12-01", [{ name: "Beef Chang", qty: 2, sen: 1400, kind: "chang" }]), shop, now)).toBe("date-closed");
  });
  it("rejects below the minimum, allows custom orders", () => {
    expect(websiteOrderProblem(mk(open, [{ name: "Beef Chang", qty: 1, sen: 700, kind: "chang" }]), shop, now)).toBe("below-minimum");
  });
  it("custom orders: any day of the week in the window, minimum 15 pieces", () => {
    const B = "Beef Chang (brown grass string)";
    // now = Sun 20 Dec 2026 8am Kuching. Earliest custom date = Wed 23 Dec (3 days' notice).
    expect(websiteOrderProblem(mk("2026-12-23", [{ name: B, qty: 15, sen: 10500, kind: "other" }]), shop, now)).toBeNull(); // a Wednesday
    expect(websiteOrderProblem(mk("2026-12-22", [{ name: B, qty: 15, sen: 10500, kind: "other" }]), shop, now)).toBe("date-closed");
    expect(websiteOrderProblem(mk("2027-06-01", [{ name: B, qty: 15, sen: 10500, kind: "other" }]), shop, now)).toBe("date-closed"); // past 90 days
    expect(websiteOrderProblem(mk("2026-12-23", [{ name: B, qty: 14, sen: 9800, kind: "other" }]), shop, now)).toBe("below-minimum");
    expect(websiteOrderProblem(mk("2026-12-23", [{ name: B, qty: 10, sen: 7000, kind: "other" }, { name: "Chicken Chang (green string)", qty: 5, sen: 3000, kind: "other" }]), shop, now)).toBeNull();
  });
  it("keeps a short grace after the cutoff", () => {
    const d = visibleDates(shop, now)[0];
    const justAfter = new Date(d.cutoffAt.getTime() + 30 * 60_000);
    expect(websiteOrderProblem(mk(d.date, [{ name: "Beef Chang", qty: 2, sen: 1400, kind: "chang" }]), shop, justAfter)).toBeNull();
    const muchLater = new Date(d.cutoffAt.getTime() + 3 * 60 * 60_000);
    expect(websiteOrderProblem(mk(d.date, [{ name: "Beef Chang", qty: 2, sen: 1400, kind: "chang" }]), shop, muchLater)).toBe("date-closed");
  });
});

describe("own-site check", () => {
  const req = (h: Record<string, string>) => new Request("https://reezkykuihchang.com/api/session", { method: "POST", headers: h });
  it("allows the site's own pages only", () => {
    expect(fromOwnSite(req({ origin: "https://reezkykuihchang.com", host: "reezkykuihchang.com" }))).toBe(true);
    expect(fromOwnSite(req({ origin: "https://evil.example", host: "reezkykuihchang.com" }))).toBe(false);
    expect(fromOwnSite(req({ host: "reezkykuihchang.com" }))).toBe(false);
    expect(fromOwnSite(req({ origin: "null", host: "reezkykuihchang.com" }))).toBe(false);
  });
});

import { clash, sampleOrders } from "../lib/orderBook";

describe("two phones saving the same order", () => {
  const [o] = sampleOrders(new Date("2026-12-15T02:00:00Z"));
  it("saves when the phone saw the latest copy", () => {
    expect(clash(o, o.updatedAt)).toBeUndefined();
    expect(clash(null, "")).toBeUndefined(); // brand-new order
    expect(clash(o, undefined)).toBeUndefined(); // older page without the check
  });
  it("refuses a stale save and hands back the latest copy", () => {
    expect(clash(o, "2026-12-14T00:00:00.000Z")).toEqual(o);
    expect(clash(null, o.updatedAt)).toBeNull(); // deleted on the other phone
  });
  it("sends the Beef and Chicken headings with each menu item", () => {
    const b = bookSettings();
    expect(b.groups.map((g) => g.id)).toEqual(["beef", "chicken"]);
    expect(b.chang.every((c) => b.groups.some((g) => g.id === c.group) && c.option)).toBe(true);
  });
});
