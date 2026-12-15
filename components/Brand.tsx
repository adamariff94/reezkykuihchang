/* Brand pieces used across the site: section titles, halal stamp and step badges.
   Logos are image files: see logoMain / logoBadge in lib/shop.ts. */

/** Gold "string" underline shared by every section heading */
export function StringLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 10" className={`string-draw h-2.5 w-28 ${className}`} aria-hidden="true">
      <path d="M2 6 C 20 1, 30 9, 50 5 S 85 1, 100 5 S 115 8, 118 4" fill="none" stroke="#f2b632" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SectionTitle({ children, light = false, as: Tag = "h2" }: { children: React.ReactNode; light?: boolean; as?: "h1" | "h2" }) {
  return (
    <div data-reveal="left">
      <Tag className={`font-display text-3xl leading-tight font-extrabold ${light ? "text-cream" : "text-maroon-dark"}`}>{children}</Tag>
      <StringLine className="mt-1" />
    </div>
  );
}

export function HalalStamp({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border-2 border-gold bg-maroon-dark px-3 py-1 text-sm font-extrabold text-cream ${className}`}>
      <span className="h-2 w-2 rounded-full bg-gold" />
      {label}
    </span>
  );
}

/** Numbered gold badge for steps */
export function StepBadge({ n }: { n: number }) {
  return (
    <span className="flex h-11 w-11 shrink-0 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 items-center justify-center rounded-full border-2 border-maroon-dark bg-gold font-display text-xl font-extrabold text-maroon-dark">
      {n}
    </span>
  );
}
