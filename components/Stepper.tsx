"use client";

export function Stepper({ value, onChange, max, label }: { value: number; onChange: (n: number) => void; max?: number; label: string }) {
  const btn = "h-12 w-12 rounded-full text-2xl font-bold leading-none disabled:opacity-30";
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" className={`${btn} bg-white text-leaf ring-2 ring-leaf`} onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label={`- ${label}`}>
        −
      </button>
      <span className="w-8 text-center text-xl font-extrabold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${btn} bg-leaf text-white`} onClick={() => onChange(value + 1)} disabled={max !== undefined && value >= max} aria-label={`+ ${label}`}>
        +
      </button>
    </div>
  );
}
