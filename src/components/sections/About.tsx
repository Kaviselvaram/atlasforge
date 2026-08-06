"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Counter, Eyebrow, Rule } from "../ui/Bits";
import { MaskReveal } from "../ui/Reveal";
import { useSection } from "@/hooks/useSection";
import { unsplash } from "@/lib/utils";

const COPY =
  "We did not build a gym. We built a room where the equipment never fails you, the coaching never flatters you, and the only variable left in the experiment is whether you showed up.";

const FIGURES = [
  { n: 3, s: "", l: "Floors, each with a job" },
  { n: 42, s: "", l: "Coaches, none freelance" },
  { n: 96, s: "%", l: "Still here after year one" },
];

/** Each word darkens from paper-grey to ink as it crosses the reading line. */
function LitWord({
  word,
  range,
  progress,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <span className="mr-[0.26em] inline-block">
      <motion.span style={{ opacity }} className="inline-block">
        {word}
      </motion.span>
    </span>
  );
}

/**
 * SCENE 02 — ETHOS
 *
 * One long declarative paragraph that resolves word by word as you read it,
 * a plate of the real room, and the three numbers that back the claim. The
 * lit-word effect replaced its blur with pure opacity: blurred type is
 * unreadable type, and this paragraph is the argument.
 */
export default function About() {
  const ref = useSection<HTMLElement>("about");
  const copyRef = useRef<HTMLParagraphElement>(null);

  const { scrollYProgress } = useScroll({
    target: copyRef,
    offset: ["start 0.85", "end 0.5"],
  });

  const { scrollYProgress: plate } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const plateY = useTransform(plate, [0, 1], ["-5%", "5%"]);

  const words = COPY.split(" ");

  return (
    <section ref={ref} id="about" className="relative z-10 section-pad">
      <div className="shell">
        <Eyebrow>The ethos</Eyebrow>

        <div className="display-lg mt-7 max-w-[38rem]">
          <SplitText as="h2" by="word" className="block text-ink">
            We do not sell
          </SplitText>
          <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
            motivation.
          </SplitText>
        </div>

        <div className="mt-28 grid gap-16 lg:grid-cols-12 lg:gap-24">
          <div className="lg:col-span-7">
            <p
              ref={copyRef}
              className="font-display text-[clamp(1.375rem,2.5vw,2.125rem)] font-medium leading-[1.34] tracking-[-0.022em] text-ink"
            >
              {words.map((w, i) => {
                const start = i / words.length;
                return (
                  <LitWord
                    key={`${w}-${i}`}
                    word={w}
                    range={[start, Math.min(1, start + 1.6 / words.length)]}
                    progress={scrollYProgress}
                  />
                );
              })}
            </p>

            <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-3">
              {FIGURES.map((s) => (
                <div key={s.l}>
                  <Rule className="mb-5" />
                  <div className="font-display text-[clamp(2.25rem,3.4vw,3rem)] font-medium leading-none tracking-[-0.035em] text-ink">
                    <Counter value={s.n} suffix={s.s} />
                  </div>
                  <p className="label mt-3 leading-[1.75]">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <MaskReveal className="relative aspect-[4/5] overflow-hidden">
                <motion.div style={{ y: plateY }} className="absolute inset-[-5%]">
                  <Image
                    src={unsplash("photo-1517836357463-d25dfeac3438", 1200)}
                    alt="The strength hall at first light"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </motion.div>
              </MaskReveal>

              <div className="mt-5 flex items-baseline justify-between gap-6">
                <p className="label">Level 01 — Strength hall</p>
                <p className="label text-stone">05:14</p>
              </div>

              <p className="body-sm mt-8 max-w-sm">
                Every plate on this floor is certified to within ten grams of
                true. Not because you would notice — because after four years of
                training against a lie, you would.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
