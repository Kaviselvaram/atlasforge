"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * The one entrance curve used across the site.
 *
 * Distances are short — twenty-odd pixels rather than sixty — and durations
 * are long. Content that travels a long way to arrive reads as an animation;
 * content that barely moves but takes its time reads as considered.
 */
const SOFT = [0.22, 1, 0.36, 1] as const;

const variants: Record<string, Variants> = {
  up: {
    hidden: { y: 22, opacity: 0 },
    show: { y: 0, opacity: 1 },
  },
  fade: {
    hidden: { opacity: 0 },
    show: { opacity: 1 },
  },
  scale: {
    hidden: { scale: 0.985, opacity: 0 },
    show: { scale: 1, opacity: 1 },
  },
  left: {
    hidden: { x: -24, opacity: 0 },
    show: { x: 0, opacity: 1 },
  },
  right: {
    hidden: { x: 24, opacity: 0 },
    show: { x: 0, opacity: 1 },
  },
};

export default function Reveal({
  children,
  className,
  variant = "up",
  delay = 0,
  duration = 1.1,
  amount = 0.3,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: keyof typeof variants;
  delay?: number;
  duration?: number;
  amount?: number;
  as?: "div" | "section" | "li" | "article" | "span";
}) {
  const MotionTag = motion[as] as typeof motion.div;

  return (
    <MotionTag
      className={cn(className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={variants[variant]}
      transition={{ duration, delay, ease: SOFT }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Wipes media in behind a moving mask. The inner scale settles from a very
 * slight over-size, which is how a print reveals rather than how a slide
 * transitions — 1.08, not 1.3.
 *
 * The observed element and the clipped element are deliberately *different*
 * nodes. `clip-path` is part of what IntersectionObserver uses to compute an
 * element's intersection rect, so putting the closed clip and the
 * `whileInView` trigger on the same node deadlocks it: the element starts
 * clipped to `inset(100%)`, which makes its own intersection ratio zero, so
 * the threshold is never met, so the clip never opens. The wipe waits on
 * itself and the media never appears at all.
 *
 * Observing an unclipped wrapper and animating the child breaks the cycle.
 */
export function MaskReveal({
  children,
  className,
  delay = 0,
  direction = "up",
  amount = 0.2,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left";
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const closed =
    direction === "up" ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div
        className="size-full"
        initial={{ clipPath: closed }}
        animate={{ clipPath: inView ? "inset(0% 0% 0% 0%)" : closed }}
        transition={{ duration: 1.4, delay, ease: SOFT }}
      >
        <motion.div
          className="size-full"
          initial={{ scale: 1.08 }}
          animate={{ scale: inView ? 1 : 1.08 }}
          transition={{ duration: 1.6, delay, ease: SOFT }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
