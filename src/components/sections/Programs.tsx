"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Eyebrow } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { pointer } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { PROGRAMS, type Program } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * SCENE 03 — DISCIPLINES
 *
 * An index, not a card grid. Six rows on a hairline rule, each carrying a
 * number, a name and a discipline; the photograph only appears as a plate
 * that follows the cursor on the row you are reading.
 *
 * This replaces six glass cards with tilt, aurora borders, radial blooms and
 * intensity meters. The information is identical and the page is quiet.
 */
function Row({
  program,
  index,
  onHover,
}: {
  program: Program;
  index: number;
  onHover: (i: number | null) => void;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 1, delay: index * 0.05, ease: SOFT }}
      onMouseEnter={() => {
        onHover(index);
        pointer.setMode("view", "View");
      }}
      onMouseLeave={() => {
        onHover(null);
        pointer.setMode("default");
      }}
      className="group relative border-b border-ink/10"
    >
      <a href="#membership" className="grid grid-cols-12 items-baseline gap-4 py-8 md:py-10">
        <span className="label col-span-2 text-stone md:col-span-1">
          {program.index}
        </span>

        <span className="col-span-10 md:col-span-5">
          <span
            className={cn(
              "block font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.05]",
              "tracking-[-0.028em] text-ink transition-transform duration-700",
              "[transition-timing-function:var(--ease-out-soft)] md:group-hover:translate-x-3",
            )}
          >
            {program.title}
          </span>
        </span>

        <span className="col-span-6 hidden md:col-span-3 md:block">
          <span className="body-sm">{program.discipline}</span>
        </span>

        <span className="col-span-6 hidden justify-self-end md:col-span-2 md:block">
          <span className="label">{program.duration}</span>
        </span>

        <span className="col-span-12 md:col-span-1 md:justify-self-end">
          <span
            className={cn(
              "hidden size-8 items-center justify-center rounded-full border border-ink/15 md:flex",
              "transition-all duration-700 [transition-timing-function:var(--ease-out-soft)]",
              "group-hover:border-ink group-hover:bg-ink",
            )}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <path
                d="M1 10L10 1M10 1H3.5M10 1v6.5"
                stroke="currentColor"
                strokeWidth="1"
                className="text-ink transition-colors duration-700 group-hover:text-paper"
              />
            </svg>
          </span>
        </span>
      </a>
    </motion.li>
  );
}

export default function Programs() {
  const ref = useSection<HTMLElement>("programs");
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section ref={ref} id="programs" className="relative z-10 section-pad">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Disciplines</Eyebrow>
            <div className="display-lg mt-7 max-w-[40rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Six ways to break
              </SplitText>
              <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
                and rebuild.
              </SplitText>
            </div>
          </div>
          <p className="body-sm max-w-sm lg:col-span-4 lg:col-start-9">
            Each discipline runs on its own periodised block. Hold one for a
            year or move between them every twelve weeks — the programming is
            written so they compound instead of collide.
          </p>
        </div>

        <div className="relative mt-24">
          {/* The plate that follows the row you are reading. */}
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[26rem] items-center justify-end xl:flex">
            {PROGRAMS.map((p, i) => (
              <motion.div
                key={p.id}
                aria-hidden
                animate={{
                  opacity: hovered === i ? 1 : 0,
                  scale: hovered === i ? 1 : 1.04,
                }}
                transition={{ duration: 0.8, ease: SOFT }}
                className="absolute h-[22rem] w-[17rem] overflow-hidden"
              >
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="17rem"
                  className="object-cover"
                />
              </motion.div>
            ))}
          </div>

          <ul className="border-t border-ink/10">
            {PROGRAMS.map((p, i) => (
              <Row key={p.id} program={p} index={i} onHover={setHovered} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
