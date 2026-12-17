"use client";
/* On-brand month calendar for custom orders. Unlike the phone's own date picker (iPhone ignores
   min/max), days outside [min, max] or on closed dates are greyed out and can't be tapped.
   All dates are Kuching calendar days, "YYYY-MM-DD". */
import { useState } from "react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

/** The days of one month as a Monday-first grid: null for the blank cells before day 1. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month, 1)).getUTCDay(); // 0 = Sunday
  const lead = (first + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(year, month, i + 1))];
}

export function DatePicker({ value, onChange, min, max, today, closed = [], label }: {
  value: string; onChange: (d: string) => void; min: string; max: string; today: string; closed?: string[]; label: string;
}) {
  const start = value || min;
  const [ym, setYm] = useState(() => ({ y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 }));
  const first = iso(ym.y, ym.m, 1);
  const last = iso(ym.y, ym.m + 1, 0);
  const canPrev = first > min;
  const canNext = last < max;
  const move = (n: number) => setYm(({ y, m }) => { const d = new Date(Date.UTC(y, m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  const nav = "press flex h-10 w-10 items-center justify-center rounded-full bg-maroon/10 text-xl font-bold text-maroon disabled:opacity-25";

  return (
    <div className="mt-2 rounded-2xl border-2 border-maroon/20 bg-cream p-3" role="group" aria-label={label}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={nav} onClick={() => move(-1)} disabled={!canPrev} aria-label="Previous month">‹</button>
        <p className="font-display text-lg font-extrabold text-maroon-dark" aria-live="polite">{MONTHS[ym.m]} {ym.y}</p>
        <button type="button" className={nav} onClick={() => move(1)} disabled={!canNext} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK.map((w) => <span key={w} className="py-1 text-xs font-bold text-ink/60">{w}</span>)}
        {monthGrid(ym.y, ym.m).map((d, i) => {
          if (!d) return <span key={`b${i}`} />;
          const off = d < min || d > max || closed.includes(d);
          const on = d === value;
          return (
            <button
              key={d}
              type="button"
              disabled={off}
              aria-pressed={on}
              aria-label={d}
              onClick={() => onChange(d)}
              className={`flex aspect-square items-center justify-center rounded-full text-base font-bold tabular-nums ${
                on ? "bg-maroon text-white" : off ? "text-ink/25 line-through decoration-ink/20" : "press bg-white text-maroon-dark ring-1 ring-maroon/20"
              } ${d === today && !on ? "outline-2 outline-offset-1 outline-gold" : ""}`}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
