"use client";
/* Scroll-linked motion with GSAP + ScrollTrigger ("scrubbing the timeline with your thumb").
   - Loads only after the page has painted, so it never slows the first view.
   - Does nothing when the phone asks for reduced motion.
   Hooks (add these attributes to any element):
     data-parallax="-12"   moves the element by that % of its height while it scrolls past
     data-scrub-string     section heading strings draw as you scroll, then the knot ties
     data-steps            the "How to order" list: the gold line fills and each step lights up
     data-scroll-progress  the gold string under the header that grows as you read down the page */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollFx() {
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      document.documentElement.classList.add("gsap-on");
      const ctx = gsap.context(() => {
        // Header progress string
        const bar = document.querySelector<HTMLElement>("[data-scroll-progress]");
        if (bar)
          gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

        // Parallax photos
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax) || -10;
          gsap.fromTo(el, { yPercent: 0 }, {
            yPercent: amount, ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top top", end: "bottom top", scrub: true },
          });
        });

        // Heading strings draw with the scroll, then the knot pops
        gsap.utils.toArray<SVGSVGElement>("[data-scrub-string]").forEach((svg) => {
          const line = svg.querySelector("path");
          const knot = svg.querySelector(".string-knot");
          const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 92%", end: "top 62%", scrub: 0.6 } });
          if (line) tl.fromTo(line, { strokeDashoffset: 140 }, { strokeDashoffset: 0, ease: "none" });
          if (knot) tl.fromTo(knot, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, ease: "back.out(3)", duration: 0.25 });
        });

        // How to order: line fills, steps light up one by one
        gsap.utils.toArray<HTMLElement>("[data-steps]").forEach((list) => {
          const fill = list.querySelector<HTMLElement>("[data-steps-fill]");
          const items = gsap.utils.toArray<HTMLElement>(list.querySelectorAll("li"));
          const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: "top 75%", end: "bottom 55%", scrub: 0.5 } });
          if (fill) tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: items.length }, 0);
          // Light every step whose point the timeline has passed (works scrolling up or down)
          tl.eventCallback("onUpdate", () => items.forEach((li, i) => li.classList.toggle("is-lit", tl.time() >= i + 0.05)));
        });
      });
      // Fonts and images can change the page height after load
      const refresh = () => ScrollTrigger.refresh();
      addEventListener("load", refresh);
      document.fonts?.ready.then(refresh);
      cleanup = () => {
        removeEventListener("load", refresh);
        ctx.revert();
        document.documentElement.classList.remove("gsap-on");
      };
    };
    // Wait until the browser is idle (or 1.2s), so the first paint stays fast
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 600);
    return () => {
      cancelled = true;
      if (!w.requestIdleCallback) clearTimeout(id);
      cleanup();
    };
  }, [path]);

  return null;
}
