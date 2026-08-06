"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Eyebrow, Marquee } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { cursor } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { GALLERY } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

const SPAN: Record<string, string> = {
  tall: "md:col-span-5 aspect-[4/5]",
  wide: "md:col-span-7 aspect-[16/11]",
  std: "md:col-span-6 aspect-[5/4]",
};

function Plate({
  src,
  title,
  meta,
  span,
  index,
}: {
  src: string;
  title: string;
  meta: string;
  span: string;
  index: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Alternating depth so the grid never travels as a single sheet — but held
  // to a few percent, because parallax you can measure is parallax you notice.
  const depth = 1 + (index % 3) * 0.4;
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`${3.5 * depth}%`, `${-3.5 * depth}%`],
  );

  return (
    <motion.figure
      ref={ref}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.2, ease: SOFT }}
      className={cn("group", SPAN[span])}
      {...cursor("view", "Look")}
    >
      <div className="relative size-full overflow-hidden bg-linen">
        <motion.div style={{ y }} className="absolute inset-[-6%]">
          <Image
            src={src}
            alt={title}
            fill
            sizes="(max-width:768px) 100vw, 55vw"
            className="object-cover transition-transform duration-[1500ms] [transition-timing-function:var(--ease-out-soft)] group-hover:scale-[1.03]"
          />
        </motion.div>
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between gap-6 border-t border-ink/10 pt-3.5">
        <span className="font-display text-[15px] font-medium tracking-[-0.012em] text-ink">
          {title}
        </span>
        <span className="label text-stone">{meta}</span>
      </figcaption>
    </motion.figure>
  );
}

/**
 * SCENE 06 — THE ROOM
 *
 * The widest breath in the edit. Full-bleed plates on an editorial grid, each
 * drifting a few percent against the scroll, each captioned on a rule the way
 * a printed portfolio would caption it.
 */
export default function Experience() {
  const ref = useSection<HTMLElement>("experience");

  return (
    <section ref={ref} id="experience" className="relative z-10 section-pad">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>The room</Eyebrow>
            <div className="display-lg mt-7 max-w-[40rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Three floors,
              </SplitText>
              <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
                each with a job.
              </SplitText>
            </div>
          </div>
          <p className="body-sm max-w-sm lg:col-span-4 lg:col-start-9">
            Strength on one. Conditioning and combat on two. Recovery on three.
            The floor is capped by design — you will never queue for a rack.
          </p>
        </div>

        <div className="mt-24 grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-12">
          {GALLERY.map((g, i) => (
            <Plate
              key={g.id}
              src={g.src}
              title={g.title}
              meta={g.meta}
              span={g.span}
              index={i}
            />
          ))}
        </div>
      </div>

      <div className="mt-28 border-y border-ink/10 py-5">
        <Marquee duration={110} reverse>
          {[
            "24/7 access",
            "Contrast therapy",
            "Calibrated plates",
            "IPF-legal platforms",
            "Private floor hours",
            "In-house physio",
          ].map((w) => (
            <span key={w} className="flex items-center">
              <span className="px-10 font-display text-[15px] font-medium text-slate">
                {w}
              </span>
              <span className="size-[3px] rounded-full bg-stone" />
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
