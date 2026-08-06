"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Counter, Eyebrow } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { cursor, pointer } from "@/lib/pointer";
import { clamp, cn } from "@/lib/utils";
import { TRANSFORMATIONS, type Transformation } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/** Draggable wipe between the two plates. Keyboard-operable as a real slider. */
function Compare({ item }: { item: Transformation }) {
  const [pos, setPos] = useState(52);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const set = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(clamp((clientX - r.left) / r.width) * 100);
  }, []);

  return (
    <div
      ref={box}
      onPointerDown={(e) => {
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e.clientX);
      }}
      onPointerMove={(e) => dragging && set(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onMouseEnter={() => pointer.setMode("drag", "Drag")}
      onMouseLeave={() => pointer.setMode("default")}
      className="group relative aspect-[4/5] w-full touch-none select-none overflow-hidden bg-linen"
    >
      <Image
        src={item.after}
        alt={`${item.name} after ${item.weeks} weeks`}
        fill
        sizes="(max-width:1024px) 100vw, 42vw"
        className="object-cover"
      />

      <div
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <Image
          src={item.before}
          alt={`${item.name} before`}
          fill
          sizes="(max-width:1024px) 100vw, 42vw"
          className="object-cover grayscale"
        />
      </div>

      {/* the handle — a hairline and a small ring, nothing more */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-px bg-ink"
        style={{ left: `${pos}%` }}
      >
        <span
          className={cn(
            "absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2",
            "items-center justify-center rounded-full border border-ink/70 bg-ink/15",
            "backdrop-blur-[2px] transition-transform duration-500",
            "[transition-timing-function:var(--ease-out-soft)]",
            dragging ? "scale-105" : "",
          )}
        >
          <svg width="17" height="10" viewBox="0 0 17 10" fill="none">
            <path
              d="M5 1L1 5l4 4M12 1l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1"
              className="text-ink"
            />
          </svg>
        </span>
      </div>

      <span className="pointer-events-none absolute left-4 top-4 label text-ink/80">
        Week 00
      </span>
      <span className="pointer-events-none absolute right-4 top-4 label text-ink/80">
        Week {item.weeks}
      </span>

      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Reveal ${item.name}'s before and after`}
        className="absolute inset-x-6 bottom-4 h-1 cursor-ew-resize appearance-none rounded-full bg-ink/30 opacity-0 focus-visible:opacity-100"
      />
    </div>
  );
}

/** A metric set as a table row: label, the number, and the delta. */
function Metric({
  m,
  delay,
}: {
  m: Transformation["metrics"][number];
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.7 });
  const down = m.to < m.from;
  const ratio = clamp(
    down ? 1 - m.to / Math.max(m.from, 1) : m.from / Math.max(m.to, 1),
  );

  return (
    <div ref={ref} className="border-t border-ink/10 pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="label">{m.label}</span>
        <span className="label text-stone">
          was {m.from}
          {m.unit}
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <span className="font-display text-[clamp(1.625rem,2.4vw,2rem)] font-medium leading-none tracking-[-0.035em] text-ink">
          <Counter value={m.to} suffix={m.unit} />
        </span>
        <span className="label text-clay">
          {down ? "−" : "+"}
          {Math.abs(Math.round(((m.to - m.from) / Math.max(m.from, 1)) * 100))}%
        </span>
      </div>

      <div className="mt-4 h-px w-full bg-ink/10">
        <motion.div
          className="h-px bg-ink"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: seen ? 0.3 + ratio * 0.68 : 0 }}
          style={{ originX: 0 }}
          transition={{ duration: 1.5, delay, ease: SOFT }}
        />
      </div>
    </div>
  );
}

/**
 * SCENE 07 — THE RECORD
 *
 * The proof: a drag-to-reveal comparison against real numbers, arranged so
 * the photograph and the data read as one record rather than a marketing
 * before-and-after.
 */
export default function Transformations() {
  const ref = useSection<HTMLElement>("transformations");
  const [active, setActive] = useState(0);
  const item = TRANSFORMATIONS[active];

  return (
    <section
      ref={ref}
      id="transformations"
      className="relative z-10 section-pad"
    >
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>The record</Eyebrow>
            <div className="display-lg mt-7 max-w-[46rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Eight months of
              </SplitText>
              <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
                unglamorous work.
              </SplitText>
            </div>
          </div>

          <div className="flex gap-8 lg:col-span-4 lg:col-start-9 lg:justify-end">
            {TRANSFORMATIONS.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setActive(i)}
                {...cursor("link")}
                aria-pressed={i === active}
                className="group relative pb-2"
              >
                <span
                  className={cn(
                    "label transition-colors duration-500",
                    i === active ? "text-ink" : "text-stone",
                  )}
                >
                  {t.name}
                </span>
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px w-full origin-left bg-ink transition-transform duration-700",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    i === active
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={item.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: SOFT }}
          className="mt-24 grid gap-14 lg:grid-cols-12 lg:gap-20"
        >
          <div className="lg:col-span-5">
            <Compare item={item} />
            <p className="label mt-4">Drag to reveal</p>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6 lg:col-start-7">
            <p className="label">{item.program}</p>
            <h3 className="mt-6 max-w-[17ch] font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.028em] text-ink">
              {item.note}
            </h3>

            <div className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-3">
              {item.metrics.map((m, i) => (
                <Metric key={m.label} m={m} delay={i * 0.1} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
