"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { scroll } from "@/lib/scroll";
import { pointer } from "@/lib/pointer";
import { useReducedMotion } from "@/hooks/useMedia";

/**
 * One RAF loop to rule them all: Lenis is driven from the GSAP ticker so the
 * smooth scroll, every GSAP tween and the WebGL stage all advance on the same
 * frame. Without this the 3D scene lags the DOM by a frame and the illusion
 * that they are one image falls apart.
 *
 * Scroll-linked reveals deliberately use IntersectionObserver (via framer's
 * `useInView`) rather than GSAP ScrollTrigger — see `SplitText` for why.
 */
export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const lenis = new Lenis({
      duration: reduced ? 0.1 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduced,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
      lerp: reduced ? 1 : 0.09,
    });

    if (process.env.NODE_ENV !== "production") {
      // Lenis owns the scroll offset, so a plain window.scrollTo desyncs it.
      // Exposing the instance keeps devtools and tests able to drive the page.
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }

    let last = 0;
    lenis.on("scroll", ({ scroll: y }: { scroll: number }) => {
      scroll.update(y, y - last);
      last = y;
    });

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Pointer tracking feeds the cursor, the lights and the camera parallax.
    const onMove = (e: PointerEvent) => {
      pointer.fine = e.pointerType === "mouse";
      pointer.update(e.clientX, e.clientY);
    };
    const onDown = () => (pointer.down = true);
    const onUp = () => (pointer.down = false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    const remeasure = () => scroll.measure();
    window.addEventListener("resize", remeasure);
    window.addEventListener("orientationchange", remeasure);

    // The preloader locks the page with `overflow: hidden`, so anything
    // measured while it is up saw a document that could not scroll.
    window.addEventListener("atlas:ready", remeasure);

    // Images and late fonts change section offsets after first paint.
    const ro = new ResizeObserver(() => remeasure());
    ro.observe(document.body);

    const t = window.setTimeout(remeasure, 400);
    if (document.fonts?.ready) void document.fonts.ready.then(remeasure);
    scroll.measure();

    // Anchor links route through Lenis so navigation is part of the film.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el && id) return;
      e.preventDefault();
      // Matches `scroll-margin-top` on sections — Lenis does the
      // scrolling, so the CSS property alone would never apply.
      lenis.scrollTo(el ?? 0, { offset: -88, duration: reduced ? 0.1 : 1.5 });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("orientationchange", remeasure);
      window.removeEventListener("atlas:ready", remeasure);
      ro.disconnect();
      window.clearTimeout(t);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [reduced]);

  return <>{children}</>;
}
