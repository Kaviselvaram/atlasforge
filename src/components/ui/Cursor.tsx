"use client";

import { useEffect, useRef, useState } from "react";
import { pointer, type CursorMode } from "@/lib/pointer";
import { damp } from "@/lib/utils";
import { useIsFinePointer, useReducedMotion } from "@/hooks/useMedia";

/** Ring diameter per state. `default` keeps the ring closed to a dot. */
const RING: Record<CursorMode, number> = {
  default: 0,
  link: 38,
  drag: 54,
  view: 62,
  play: 48,
  text: 0,
  hidden: 0,
};

/**
 * A single ink dot that tracks the pointer, and a hairline ring that opens
 * around it over anything interactive.
 *
 * The previous cursor had a trailing ring, directional stretch, click bursts
 * and a glow. All of it was legible as effort. What is left is one shape that
 * answers one question — is this thing interactive — and a label when the
 * answer needs a word.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const dotInner = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const labelBox = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  const finePointer = useIsFinePointer();
  const reducedMotion = useReducedMotion();
  const enabled = finePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("cursor-hidden");
    return () => document.documentElement.classList.remove("cursor-hidden");
  }, [enabled]);

  useEffect(() => pointer.subscribe(() => setLabel(pointer.label)), []);

  useEffect(() => {
    if (!enabled) return;

    let x = pointer.x;
    let y = pointer.y;
    let size = 0;
    let raf = 0;
    let prev = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      // The ring is drawn to where the dot already is. It used to close only
      // 30% of the gap per frame, which put it five or six frames behind the
      // hand — far enough to read as the whole cursor being slow.
      x = damp(x, pointer.x, 0.62, dt);
      y = damp(y, pointer.y, 0.62, dt);
      size = damp(size, RING[pointer.mode] * (pointer.down ? 0.86 : 1), 0.3, dt);

      // The dot is pinned to the raw pointer with nothing between the two:
      // no easing here and no CSS transition on this element. Scale lives on
      // a child so it can still animate without the position inheriting the
      // transition and dragging the dot 200ms behind the mouse.
      if (dot.current) {
        dot.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      }
      if (dotInner.current) {
        dotInner.current.style.transform = `translate(-50%, -50%) scale(${
          pointer.down ? 0.7 : size > 6 ? 0.45 : 1
        })`;
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        // Sized rather than scaled, so the hairline stays exactly one pixel
        // at every diameter instead of thinning to 0.6px on the link state.
        ring.current.style.width = `${size}px`;
        ring.current.style.height = `${size}px`;
        ring.current.style.opacity = size > 3 ? "1" : "0";
      }
      if (labelBox.current) {
        labelBox.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    // Moving the dot from the event itself rather than waiting for the next
    // frame. A pointermove can arrive at any point within a frame, and on a
    // high-rate mouse several arrive per frame, so this is the difference
    // between a dot that is attached to the hand and one that is always a
    // frame behind it.
    const track = (e: PointerEvent) => {
      if (dot.current) {
        dot.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };
    window.addEventListener("pointermove", track, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", track);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120]">
      <div
        ref={ring}
        className="absolute left-0 top-0 rounded-full border border-ink/30 transition-opacity duration-300 will-change-transform"
        style={{ opacity: 0 }}
      />
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div
          ref={dotInner}
          className="size-[6px] rounded-full bg-ink transition-transform duration-200"
        />
      </div>
      <div
        ref={labelBox}
        className="absolute left-0 top-0 flex items-center justify-center"
      >
        <span
          className="label text-ink transition-opacity duration-300"
          style={{ opacity: label ? 1 : 0 }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
