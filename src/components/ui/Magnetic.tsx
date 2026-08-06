"use client";

import { useEffect, useRef, cloneElement, type ReactElement } from "react";
import gsap from "gsap";

/**
 * Pulls its child a few pixels toward the cursor inside a padded hit area,
 * then eases it home.
 *
 * Tuned well below the usual: an elastic overshoot on a button is the single
 * most common tell of a template. The motion should be just enough that the
 * control feels like it noticed you.
 */
export default function Magnetic({
  children,
  strength = 0.2,
  radius = 60,
  disabled = false,
}: {
  children: ReactElement<{ ref?: React.Ref<HTMLElement> }>;
  strength?: number;
  radius?: number;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) / 2 + radius;

      if (dist < reach) {
        const falloff = 1 - dist / reach;
        xTo(dx * strength * falloff);
        yTo(dy * strength * falloff);
      } else {
        xTo(0);
        yTo(0);
      }
    };

    const home = () => {
      xTo(0);
      yTo(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", home);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", home);
      gsap.killTweensOf(el);
    };
  }, [strength, radius, disabled]);

  // Forwarding the ref onto the child, not reading it.
  // eslint-disable-next-line react-hooks/refs
  return cloneElement(children, { ref });
}
