/* Brand pieces used across the site: the chang mark, wordmark, section titles and halal stamp.
   The mark is a placeholder drawing of a leaf-wrapped chang tied with gold string.
   TODO: swap ChangMark for their real logo once we have the file. */

export function ChangMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="33" cy="58" rx="22" ry="3.5" fill="#1d4a21" opacity=".18" />
      <path d="M32 7 L7 50 L36 57 Z" fill="#3f8a3c" />
      <path d="M32 7 L36 57 L58 45 Z" fill="#2a5e2b" />
      <path d="M32 7 L16 52 M32 7 L26 54.5 M32 7 L44 52.5 M32 7 L51 48.5" stroke="#7cbf68" strokeWidth="1" opacity=".55" />
      <path d="M12 41 L35.5 47 L55 38" fill="none" stroke="#f2b632" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 25 L33.8 28.5 L45 22.5" fill="none" stroke="#f2b632" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 7 C29 3 30 1 32 1 C34 1 35 3 32 7" fill="none" stroke="#f2b632" strokeWidth="2" />
    </svg>
  );
}

export function Wordmark({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <span className="flex items-center gap-2">
      <ChangMark className={big ? "h-16 w-16" : "h-10 w-10"} />
      <span className="leading-none">
        <span className={`block font-display font-extrabold whitespace-nowrap ${big ? "text-3xl" : "text-xl"} ${light ? "text-cream" : "text-maroon-dark"}`}>
          Reezky Kuih Chang
        </span>
        <span className={`mt-0.5 block font-bold whitespace-nowrap tracking-[0.14em] ${big ? "text-xs" : "text-[10px]"} ${light ? "text-gold" : "text-chili"}`}>
          HALAL BAKCHANG · KUCHING
        </span>
      </span>
    </span>
  );
}

/** Gold "string" underline shared by every section heading */
export function StringLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 10" className={`h-2.5 w-28 ${className}`} aria-hidden="true">
      <path d="M2 6 C 20 1, 30 9, 50 5 S 85 1, 100 5 S 115 8, 118 4" fill="none" stroke="#f2b632" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SectionTitle({ children, light = false, as: Tag = "h2" }: { children: React.ReactNode; light?: boolean; as?: "h1" | "h2" }) {
  return (
    <div>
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
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-maroon-dark bg-gold font-display text-xl font-extrabold text-maroon-dark">
      {n}
    </span>
  );
}
