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
