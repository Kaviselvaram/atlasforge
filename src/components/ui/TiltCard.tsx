"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/**
 * A card that lifts.
 *
 * The tilt is deliberately near the threshold of perception — around three
 * degrees, where the previous pass used nine. At nine degrees a card announces
 * that it is a 3D surface; at three it simply feels like it is made of
 * something. The shadow does most of the work.
 */
export default function TiltCard({
  children,
  className,
  max = 3,
  lift = 6,
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  lift?: number;
  disabled?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const card = inner.current;
    if (!el || !card || disabled) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const opts = { duration: 1, ease: "power3.out" } as const;
    const rx = gsap.quickTo(card, "rotationX", opts);
    const ry = gsap.quickTo(card, "rotationY", opts);
    const ty = gsap.quickTo(card, "y", opts);

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rx(-(py - 0.5) * 2 * max);
      ry((px - 0.5) * 2 * max);
    };

    const onEnter = () => ty(-lift);
    const onLeave = () => {
      rx(0);
      ry(0);
      ty(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(card);
    };
  }, [max, lift, disabled]);

  return (
    <div ref={root} className={cn("[perspective:1600px]", className)}>
      <div
        ref={inner}
        className="relative size-full [transform-style:preserve-3d] will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}
