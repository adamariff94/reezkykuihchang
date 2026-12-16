import { Fragment } from "react";
/* Brand pieces used across the site: section titles, halal stamp and step badges.
   Logos are image files: see logoMain / logoBadge in lib/shop.ts. */

/** Gold "string" underline shared by every section heading */
export function StringLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 12" className={`string-draw h-3 w-32 overflow-visible ${className}`} aria-hidden="true" data-scrub-string>
      <path d="M2 6 C 20 1, 30 9, 50 5 S 85 1, 100 5 S 115 8, 118 5" fill="none" stroke="#f2b632" strokeWidth="3" strokeLinecap="round" />
      {/* the "knot" that ties off the string */}
      <g className="string-knot">
        <circle cx="122" cy="5" r="4" fill="#d9a23a" stroke="#8c2a22" strokeWidth="1.5" />
        <path d="M122 9 l-3 3 M122 9 l3 3" stroke="#d9a23a" strokeWidth="2" strokeLinecap="round" />
      </g>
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

/** Hero heading: words rise in one after another (pure CSS, so it works before any script loads).
 *  The h1 keeps the whole name as one text for screen readers and search engines. */
export function RiseWords({ text, className = "", delayMs = 350 }: { text: string; className?: string; delayMs?: number }) {
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="word-mask">
            <span className="word-rise" style={{ "--d": `${delayMs + i * 120}ms` } as React.CSSProperties}>{w}</span>
          </span>
          {/* the space sits between the masks, so the name always reads "Reezky Kuih Chang" */}
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </h1>
  );
}

/** Soft steam rising off the hero photo (pure CSS/SVG, very light). */
export function Steam({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`steam pointer-events-none ${className}`} aria-hidden="true">
      {[18, 52, 86].map((x, i) => (
        <path
          key={x}
          d={`M${x} 118 C ${x - 14} 95, ${x + 14} 78, ${x} 58 S ${x - 12} 22, ${x + 2} 4`}
          fill="none" stroke="#fffaf0" strokeWidth="13" strokeLinecap="round"
          style={{ "--d": `${i * 1.3}s` } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}
