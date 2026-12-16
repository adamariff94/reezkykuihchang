"use client";
/* Springy, "physical" motion with the Motion library (motion.dev).
   Everything respects the phone's "reduce motion" setting (MotionConfig reducedMotion="user"),
   and the animation engine loads after the page, so first paint stays fast. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, animate, m, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const loadFeatures = () => import("./motionFeatures").then((r) => r.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/** Card that leans toward the mouse (desktop) and gives a soft squeeze on tap (phones). */
export function TiltCard({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 220, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), spring);
  const glareX = useTransform(px, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useTransform(glareX, (x) => `radial-gradient(circle at ${x} 0%, rgba(255,240,200,.45), transparent 55%)`);
  const reduce = useReducedMotion();

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => { px.set(0); py.set(0); };

  return (
    <m.article
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      whileHover={reduce ? undefined : { y: -5 }}
      whileTap={{ scale: 0.98 }}
      style={{ ...style, rotateX, rotateY, transformPerspective: 900 }}
      className={`relative ${className}`}
    >
      {children}
      <m.span aria-hidden="true" className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glare }} />
    </m.article>
  );
}

/** Money that counts up/down to the new amount instead of jumping. */
export function CountUp({ sen, format, className = "" }: { sen: number; format: (sen: number) => string; className?: string }) {
  const [shown, setShown] = useState(sen);
  const from = useRef(sen);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { from.current = sen; return; }
    const ctl = animate(from.current, sen, {
      duration: 0.45, ease: "easeOut",
      onUpdate: (v) => { from.current = v; setShown(Math.round(v)); },
    });
    return () => ctl.stop();
  }, [sen, reduce]);
  return <span className={className} aria-live="polite">{format(reduce ? sen : shown)}</span>;
}

/** Order steps slide left/right depending on going forward or back. */
export function StepSlide({ step, children }: { step: number; children: React.ReactNode }) {
  // Remember the last step to know the direction (React's "adjust state while rendering" pattern)
  const [prev, setPrev] = useState(step);
  const [dir, setDir] = useState(1);
  if (step !== prev) {
    setPrev(step);
    setDir(step > prev ? 1 : -1);
  }
  return (
    <AnimatePresence mode="popLayout" initial={false} custom={dir}>
      <m.div
        key={step}
        custom={dir}
        variants={{
          enter: (d: number) => ({ opacity: 0, x: 40 * d }),
          center: { opacity: 1, x: 0 },
          exit: (d: number) => ({ opacity: 0, x: -40 * d }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="space-y-4"
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

/** "Order sent": a burst of gold string pieces, and the chang logo swings like it's just been tied. */
export function SentBurst({ logo }: { logo: string }) {
  const bits = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const r = 70 + (i % 3) * 22;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, rot: (i * 47) % 360, round: i % 2 === 0 };
  });
  return (
    <div className="relative mx-auto h-28 w-28" aria-hidden="true">
      {bits.map((b, i) => (
        <m.span
          key={i}
          className={`absolute top-1/2 left-1/2 ${b.round ? "h-2.5 w-2.5 rounded-full bg-gold" : "h-1.5 w-4 rounded-full bg-[#a8814f]"}`}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: b.x, y: b.y, opacity: 0, scale: 1, rotate: b.rot }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.05 }}
        />
      ))}
      <m.img
        src={logo}
        alt=""
        className="absolute inset-0 m-auto h-24 w-24 object-contain"
        style={{ transformOrigin: "50% 0%" }}
        initial={{ scale: 0.3, rotate: -18 }}
        animate={{ scale: 1, rotate: [-18, 14, -9, 5, -2, 0] }}
        transition={{ scale: { type: "spring", stiffness: 300, damping: 14 }, rotate: { duration: 1.6, ease: "easeOut" } }}
      />
    </div>
  );
}
