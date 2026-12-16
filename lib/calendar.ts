/* "Add to calendar" for the delivery day: an .ics file (works with iPhone, Android, Outlook)
   and a Google Calendar link. All-day event on the delivery date, no personal details inside. */

const compact = (date: string) => date.replace(/-/g, "");
function nextDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function calendarText(shopName: string, orderRef?: string) {
  return {
    title: `${shopName} delivery`,
    details: `Your ${shopName} order${orderRef ? ` ${orderRef}` : ""} arrives today by Grab rider, from 10am.`,
  };
}

export function icsFile(date: string, shopName: string, orderRef?: string): string {
  const { title, details } = calendarText(shopName, orderRef);
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Reezky Kuih Chang//Order//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${orderRef ?? compact(date)}-${compact(date)}@reezkykuihchang`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${compact(date)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(date))}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function googleCalendarLink(date: string, shopName: string, orderRef?: string): string {
  const { title, details } = calendarText(shopName, orderRef);
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${compact(date)}/${compact(nextDay(date))}`, details });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Countdown wording for the next cutoff: "in 15 days", "in 5h 20m", "in 12 min". */
export function closesIn(cutoff: Date, now: Date): string | null {
  const ms = cutoff.getTime() - now.getTime();
  if (ms <= 0) return null;
  const min = Math.floor(ms / 60_000);
  const h = Math.floor(min / 60);
  const d = Math.floor(h / 24);
  if (d >= 2) return `in ${d} days`;
  if (h >= 1) return `in ${h}h ${min % 60}m`;
  return `in ${Math.max(1, min)} min`;
}
