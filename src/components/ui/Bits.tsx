"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

const SOFT = [0.22, 1, 0.36, 1] as const;

/** Fixed paper grain over the whole page. */
export function Grain() {
  return <div className="grain" aria-hidden />;
}

/**
 * Section label. An index, a word, and a rule that draws to fill the row —
 * the rule is what turns two small pieces of text into a masthead.
 */
export function Eyebrow({
  children,
  index,
  className,
}: {
  children: React.ReactNode;
  index?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.9, ease: SOFT }}
      className={cn("flex items-center gap-5", className)}
    >
      {index && <span className="label text-stone">{index}</span>}
      <span className="label text-ink">{children}</span>
      <motion.span
        className="h-px flex-1 origin-left bg-ink/12"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.5, delay: 0.12, ease: SOFT }}
      />
    </motion.div>
  );
}

/** Counts to `value` once visible; spring so the last digits settle. */
export function Counter({
  value,
  suffix = "",
  className,
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  className?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const mv = useMotionValue(0);
  // Settles inside about a second — slow enough to read as counting, quick
  // enough that a price is never caught a digit short.
  const spring = useSpring(mv, { stiffness: 90, damping: 30, mass: 1 });
  // Seeded with the real figure, not zero. Every state where the count-up
  // does not run — server render, before hydration, reduced motion, a fast
  // scroll straight past — then shows the true number. A membership page that
  // says "$0 / month" for even one frame is worse than one that never counts.
  const [shown, setShown] = useState(() => value.toFixed(decimals));

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value.toFixed(decimals));
      return;
    }
    spring.jump(0);
    mv.set(value);
  }, [inView, mv, spring, value, decimals]);

  useEffect(
    () => spring.on("change", (v) => setShown(v.toFixed(decimals))),
    [spring, decimals],
  );

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {shown}
      {suffix}
    </span>
  );
}

/** Infinite ticker. Duplicated once and translated -50% for a seamless loop. */
export function Marquee({
  children,
  duration = 70,
  reverse = false,
  className,
}: {
  children: React.ReactNode;
  duration?: number;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden edge-fade-x", className)}>
      <div
        className="marquee-track"
        style={{
          ["--marquee-duration" as string]: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

/** A hairline that draws left to right when scrolled into view. */
export function Rule({ className }: { className?: string }) {
  return (
    <motion.div
      className={cn("h-px w-full origin-left bg-ink/12", className)}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 1.5, ease: SOFT }}
    />
  );
}
