"use client";

import { useEffect, useRef, type ElementType } from "react";
import { useInView } from "framer-motion";
import gsap from "gsap";
import { cn } from "@/lib/utils";

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
  /** `word` gives a masked slide-up; `char` gives a blur-to-sharp cascade. */
  by?: "word" | "char";
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Fire on mount instead of waiting for the type to scroll into view. */
  onMount?: boolean;
  /** How much of the element must be visible before it plays. */
  amount?: number;
};

/**
 * Type that arrives rather than appears. Words rise out of a mask, characters
 * resolve from blur — both are wrapped so the animation never reflows text.
 *
 * Visibility is observed with IntersectionObserver rather than ScrollTrigger.
 * ScrollTrigger caches each trigger's start against the scroller at the moment
 * it is created, and these mount while the preloader still has the document
 * locked at `overflow: hidden` — so every start was measured against a page
 * that could not scroll. An observer has no such cached state, and it is the
 * same mechanism every other reveal on the page already uses.
 */
export default function SplitText({
  children,
  as: Tag = "span",
  className,
  by = "word",
  delay = 0,
  stagger,
  duration = 1.25,
  onMount = false,
  amount = 0.25,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root, { once: true, amount });

  /**
   * Deliberately idempotent. StrictMode mounts, unmounts and remounts every
   * effect in development, so the cleanup kills a tween that has barely
   * started — anything that latched "already played" would leave the type
   * parked below its mask forever. Re-parking and replaying on each run is
   * both correct and invisible, because the parked state is where it already
   * was.
   */
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const pieces = el.querySelectorAll<HTMLElement>("[data-piece]");
    if (!pieces.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    if (reduced) {
      gsap.set(pieces, { yPercent: 0, opacity: 1 });
      return;
    }

    /**
     * Words rise out of a mask with no rotation; characters simply fade up.
     * The previous pass added a 2.5° tilt and a 14px blur — both are visible
     * as technique, and technique is the thing luxury never shows you.
     */
    gsap.set(
      pieces,
      by === "word"
        ? { yPercent: 110, opacity: 1 }
        : { yPercent: 34, opacity: 0 },
    );

    if (!onMount && !inView) return;

    const tween = gsap.to(pieces, {
      yPercent: 0,
      opacity: 1,
      duration,
      delay,
      // A long, decelerating settle. No overshoot anywhere on this site.
      ease: "power3.out",
      stagger: stagger ?? (by === "word" ? 0.055 : 0.016),
    });

    return () => {
      tween.kill();
    };
  }, [by, delay, duration, onMount, stagger, inView]);

  const words = by === "word" ? children.split(" ") : [];

  const content =
    by === "word"
      ? words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]"
          >
            <span data-piece className="inline-block will-change-transform">
              {word}
            </span>
            {i < words.length - 1 && (
              <span className="inline-block">&nbsp;</span>
            )}
          </span>
        ))
      : Array.from(children).map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            data-piece
            className="inline-block whitespace-pre will-change-[transform,opacity,filter]"
          >
            {ch}
          </span>
        ));

  // Narrowed to a concrete signature: leaving it as ElementType makes the
  // props a union wide enough that TS gives up on it.
  const Element = Tag as unknown as React.FC<{
    ref?: React.Ref<HTMLElement>;
    className?: string;
    children?: React.ReactNode;
  }>;

  return (
    <Element ref={root} className={cn(className)}>
      {content}
    </Element>
  );
}
