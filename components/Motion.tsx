"use client";
/* Site-wide motion, kept light (no animation library).
   - Anything with data-reveal fades up when it scrolls into view (stagger with style={{"--d": "120ms"}}).
   - The header gets a soft shadow once the page is scrolled.
   - Without JavaScript, or with "reduce motion" on the phone, everything simply shows. */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Motion() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    // Already on screen when the page opens: show straight away (no flash of hidden content)
    const h = innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < h && r.bottom > 0) el.classList.add("is-in");
    }
    root.classList.add("motion-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.filter((el) => !el.classList.contains("is-in")).forEach((el) => io.observe(el));
    // React can swap parts of the page after this runs (e.g. a re-render): watch new ones too,
    // so nothing ever stays hidden.
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          const found = [n, ...n.querySelectorAll<HTMLElement>("[data-reveal]")].filter((e) => e.matches("[data-reveal]:not(.is-in)"));
          found.forEach((e) => io.observe(e));
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [path]);

  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => root.classList.toggle("scrolled", scrollY > 8));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
