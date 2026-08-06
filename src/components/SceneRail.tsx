"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { scroll, SECTION_ORDER, type SectionId } from "@/lib/scroll";
import { cursor } from "@/lib/pointer";
import { cn } from "@/lib/utils";

const LABELS: Record<SectionId, string> = {
  hero: "Arrival",
  about: "Ethos",
  programs: "Disciplines",
  equipment: "Arsenal",
  trainers: "Coaches",
  experience: "The room",
  transformations: "The record",
  membership: "Membership",
  testimonials: "Words",
  cta: "Enquire",
};

/**
 * The index. Ten marks down the right margin, one per chapter.
 *
 * Only the active label is set; the rest are ticks. The previous version also
 * carried a running percentage and a progress bar — an index does not need to
 * tell you how much of the book is left.
 */
export default function SceneRail() {
  const [active, setActive] = useState<SectionId>("hero");
  const [visible, setVisible] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const tick = () => {
      let best: SectionId = "hero";
      let score = 0;
      for (const id of SECTION_ORDER) {
        const f = scroll.sectionFocus(id);
        if (f > score) {
          score = f;
          best = id;
        }
      }
      setActive(best);
      setVisible(scroll.y > scroll.vh * 0.6);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  return (
    <motion.aside
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-[clamp(1rem,2.2vw,2.25rem)] top-1/2 z-[80] hidden -translate-y-1/2 xl:block"
      style={{ pointerEvents: visible ? "auto" : "none" }}
    >
      <ol className="flex flex-col items-end gap-3">
        {SECTION_ORDER.map((id) => {
          const on = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                {...cursor("link")}
                aria-label={LABELS[id]}
                aria-current={on ? "true" : undefined}
                className="group flex items-center justify-end gap-3"
              >
                <span
                  className={cn(
                    "label text-[9.5px] transition-all duration-700",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    on
                      ? "translate-x-0 text-ink opacity-100"
                      : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60",
                  )}
                >
                  {LABELS[id]}
                </span>
                <span
                  className={cn(
                    "h-px transition-all duration-700",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    on
                      ? "w-6 bg-ink"
                      : "w-2.5 bg-ink/25 group-hover:w-4 group-hover:bg-ink/50",
                  )}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </motion.aside>
  );
}
