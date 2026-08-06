"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Eyebrow } from "../ui/Bits";
import Magnetic from "../ui/Magnetic";
import { useSection } from "@/hooks/useSection";
import { cursor } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { TESTIMONIALS } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;
const DWELL = 8000;

function Arrow({ dir }: { dir: -1 | 1 }) {
  return (
    <svg
      width="14"
      height="11"
      viewBox="0 0 14 11"
      fill="none"
      aria-hidden
      className={dir === -1 ? "rotate-180" : ""}
    >
      <path d="M1 5.5h11M8.5 1l4 4.5-4 4.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/**
 * SCENE 09 — IN THEIR WORDS
 *
 * One quote at a time, set large on paper. No card, no stack, no glass — a
 * pull quote in a magazine is not in a box. Only the type cross-fades, so
 * nothing slides across the reader's eye mid-sentence.
 */
export default function Testimonials() {
  const ref = useSection<HTMLElement>("testimonials");
  const [[index, dir], setState] = useState<[number, -1 | 1]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);
  const visible = useInView(ref, { amount: 0.35 });

  const go = useCallback((step: -1 | 1) => {
    setState(([i]) => [
      (i + step + TESTIMONIALS.length) % TESTIMONIALS.length,
      step,
    ]);
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    timer.current = window.setTimeout(() => go(1), DWELL);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [index, paused, visible, go]);

  const item = TESTIMONIALS[index];

  return (
    <section ref={ref} id="testimonials" className="relative z-10 section-pad">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>In their words</Eyebrow>
            <div className="display-lg mt-7 max-w-[44rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Nobody was paid
              </SplitText>
              <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
                to say any of this.
              </SplitText>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:col-span-4 lg:col-start-9 lg:justify-end">
            <Magnetic strength={0.2}>
              <button
                onClick={() => go(-1)}
                aria-label="Previous"
                {...cursor("link")}
                className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors duration-500 hover:border-ink"
              >
                <Arrow dir={-1} />
              </button>
            </Magnetic>
            <Magnetic strength={0.2}>
              <button
                onClick={() => go(1)}
                aria-label="Next"
                {...cursor("link")}
                className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors duration-500 hover:border-ink"
              >
                <Arrow dir={1} />
              </button>
            </Magnetic>
          </div>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-24 min-h-[20rem] border-t border-ink/12 pt-14"
        >
          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={item.id}
              custom={dir}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.75, ease: SOFT }}
              className="grid gap-12 lg:grid-cols-12"
            >
              <blockquote className="lg:col-span-8">
                <p className="font-display text-[clamp(1.5rem,3.1vw,2.625rem)] font-medium leading-[1.24] tracking-[-0.026em] text-ink">
                  {item.quote}
                </p>
              </blockquote>

              <figcaption className="flex items-start gap-4 lg:col-span-3 lg:col-start-10">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-linen">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </span>
                <span className="pt-1">
                  <span className="block font-display text-[15px] font-medium tracking-[-0.012em] text-ink">
                    {item.name}
                  </span>
                  <span className="label mt-1.5 block">{item.role}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {/* index marks */}
        <div className="mt-14 flex gap-1.5">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setState([i, i > index ? 1 : -1])}
              aria-label={`Quote ${i + 1}`}
              {...cursor("link")}
              className="group h-4 flex-1"
            >
              <span
                className={cn(
                  "block h-px w-full transition-colors duration-700",
                  "[transition-timing-function:var(--ease-out-soft)]",
                  i === index
                    ? "bg-ink"
                    : "bg-ink/15 group-hover:bg-ink/40",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
