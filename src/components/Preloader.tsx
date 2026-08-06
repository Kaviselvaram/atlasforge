"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scroll } from "@/lib/scroll";
import { BRAND } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;
const IN_OUT = [0.65, 0, 0.35, 1] as const;

const WORD = "ATLAS";

/**
 * The title card.
 *
 * No spinner and no progress bar — a percentage counter tells you the site is
 * busy, which is the opposite of what an entrance should communicate. Instead
 * the wordmark simply sets itself: letters rise out of a mask, a hairline
 * draws beneath them, and when the page is genuinely ready the letters leave
 * the same way they arrived and the card lifts off in one piece.
 *
 * Everything here runs on a fixed, confident timeline. Loading state only
 * decides *when* the exit begins, never how fast anything moves.
 */
export default function Preloader() {
  const [done, setDone] = useState(false);
  const held = useRef(true);

  useEffect(() => {
    document.documentElement.classList.add("lenis-stopped");
    window.scrollTo(0, 0);

    let cancelled = false;

    const release = () => {
      if (cancelled || !held.current) return;
      held.current = false;
      setDone(true);
      document.documentElement.classList.remove("lenis-stopped");
      scroll.ready = true;
      scroll.measure();
      window.dispatchEvent(new Event("atlas:ready"));
    };

    // Real signals — fonts and window load — but never less than the time the
    // wordmark needs to finish setting, and never more than a short ceiling.
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((res) => {
        if (document.readyState === "complete") return res();
        window.addEventListener("load", () => res(), { once: true });
      }),
    ]);

    const floor = new Promise<void>((res) => setTimeout(res, 1500));
    const ceiling = window.setTimeout(release, 3600);

    void Promise.all([ready, floor]).then(release);

    return () => {
      cancelled = true;
      window.clearTimeout(ceiling);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-paper"
          exit={{ y: "-100%" }}
          transition={{ duration: 1.1, ease: IN_OUT, delay: 0.42 }}
        >
          <div className="flex flex-col items-center">
            <h1 className="flex overflow-hidden" aria-label={BRAND.name}>
              {Array.from(WORD).map((letter, i) => (
                <span key={i} className="overflow-hidden">
                  <motion.span
                    aria-hidden
                    className="block font-display text-[clamp(2.75rem,8vw,6rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink"
                    initial={{ y: "115%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-115%" }}
                    transition={{
                      duration: 0.95,
                      ease: SOFT,
                      delay: 0.1 + i * 0.055,
                      // The exit runs top-down, mirroring the entrance.
                      ...(done ? { delay: i * 0.035 } : {}),
                    }}
                  >
                    {letter}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div
              className="mt-6 h-px w-[clamp(9rem,22vw,17rem)] origin-center bg-ink/25"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ scaleX: 0 }}
              transition={{ duration: 1.25, ease: SOFT, delay: 0.35 }}
            />

            <motion.p
              className="label mt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.9, ease: SOFT, delay: 0.75 }}
            >
              {BRAND.sub} · {BRAND.city}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
