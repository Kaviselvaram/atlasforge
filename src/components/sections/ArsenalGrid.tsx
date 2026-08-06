"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Eyebrow } from "../ui/Bits";
import SplitText from "../ui/SplitText";
import { EQUIPMENT } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * The arsenal as a catalogue spread.
 *
 * This replaced a pinned scroll that ran six viewport-heights to show six
 * objects. Pinning is a good device when the sequence is the point; here the
 * visitor wants to know what is on the floor, and a grid answers that in one
 * screen instead of six. Everything the pinned version said is still here.
 *
 * One column on a phone, two from tablet, three on desktop.
 */
export default function ArsenalGrid() {
  return (
    <section className="relative z-10 section-pad">
      <div className="shell">
        <Eyebrow>The arsenal</Eyebrow>
        <div className="display-lg mt-7 max-w-[22ch]">
          <SplitText as="h1" by="word" className="block text-ink">
            Iron you can trust
          </SplitText>
          <SplitText as="p" by="word" delay={0.06} className="block text-stone">
            with a triple.
          </SplitText>
        </div>
        <p className="body-sm mt-8 max-w-[46ch]">
          Every plate is certified to within ten grams of true, and every bar is
          replaced on a schedule rather than when it fails.
        </p>

        {/* Two up from the narrowest screen. One full-width plate per piece cost
            a whole phone screen each and turned a six-item catalogue into a
            five-screen scroll; at two up the same information is one glance. */}
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:mt-16 lg:grid-cols-3">
          {EQUIPMENT.map((e, i) => (
            <motion.li
              key={e.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.06, ease: SOFT }}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-linen">
                <Image
                  src={e.image}
                  alt={e.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover brightness-[0.78] contrast-[1.05] saturate-[0.35]"
                />
              </div>

              {/* Stacked at two-up, on one line once there is room. A flex
                  item will not shrink below its longest word, so at a 163px
                  column "Calibrated Plate" ran straight under the origin
                  label instead of wrapping above it. */}
              <div className="mt-5 flex flex-col gap-1.5 border-t border-ink/12 pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h2 className="min-w-0 font-display text-[1.0625rem] font-medium tracking-[-0.015em] text-ink">
                  {e.name}
                </h2>
                <span className="label shrink-0 text-stone">{e.origin}</span>
              </div>

              <p className="body-sm mt-3 text-[14px]">{e.detail}</p>
              <p className="label mt-4 text-ink">{e.spec}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
