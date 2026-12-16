import { describe, expect, it } from "vitest";
import { closesIn, googleCalendarLink, icsFile } from "../lib/calendar";

describe("calendar", () => {
  it("makes an all-day event on the delivery date", () => {
    const ics = icsFile("2027-01-01", "Reezky Kuih Chang", "RKC-0101-AB12");
    expect(ics).toContain("DTSTART;VALUE=DATE:20270101");
    expect(ics).toContain("DTEND;VALUE=DATE:20270102");
    expect(ics).toContain("RKC-0101-AB12");
  });
  it("rolls the end date over the month", () => {
    expect(googleCalendarLink("2027-01-31", "Reezky Kuih Chang")).toContain("dates=20270131%2F20270201");
  });
  it("words the countdown", () => {
    const now = new Date("2026-12-16T00:00:00Z");
    expect(closesIn(new Date("2026-12-31T09:00:00Z"), now)).toBe("in 15 days");
    expect(closesIn(new Date("2026-12-16T05:20:00Z"), now)).toBe("in 5h 20m");
    expect(closesIn(new Date("2026-12-16T00:12:30Z"), now)).toBe("in 12 min");
    expect(closesIn(new Date("2026-12-15T00:00:00Z"), now)).toBeNull();
  });
});
