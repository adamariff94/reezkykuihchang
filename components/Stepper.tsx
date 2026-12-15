"use client";

export function Stepper({ value, onChange, max, label }: { value: number; onChange: (n: number) => void; max?: number; label: string }) {
  const btn = "press h-11 w-11 min-[400px]:h-12 min-[400px]:w-12 rounded-full text-2xl font-bold leading-none disabled:opacity-30";
  return (
    <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label={label}>
      <button type="button" className={`${btn} bg-white text-maroon ring-2 ring-maroon`} onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label={`- ${label}`}>
        −
      </button>
      <span key={value} className="anim-pop w-7 text-center text-xl font-extrabold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${btn} bg-maroon text-white`} onClick={() => onChange(value + 1)} disabled={max !== undefined && value >= max} aria-label={`+ ${label}`}>
        +
      </button>
    </div>
  );
}
