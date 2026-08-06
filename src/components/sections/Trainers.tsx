"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SplitText from "../ui/SplitText";
import { Eyebrow } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { pointer } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { TRAINERS } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * SCENE 05 — THE COACHES
 *
 * Four portraits set as plates in a catalogue. The image is the whole card:
 * no frame, no gradient scrim, no glow. Detail lives underneath in the
 * caption, and the quote arrives on hover as a line of type rather than a
 * panel sliding up.
 */
export default function Trainers() {
  const ref = useSection<HTMLElement>("trainers");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section ref={ref} id="trainers" className="relative z-10 section-pad">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>The coaches</Eyebrow>
            <div className="display-lg mt-7 max-w-[44rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Forty-two on staff.
              </SplitText>
              <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
                None freelance.
              </SplitText>
            </div>
          </div>
          <p className="body-sm max-w-sm lg:col-span-4 lg:col-start-9">
            Every coach here is salaried, which means nobody is selling you a
            package. They are paid to make you strong, not to make you stay.
          </p>
        </div>

        {/* Two up on phones — a roster reads better as a contact sheet than as
            four full-screen portraits stacked. */}
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-16 lg:mt-24 lg:grid-cols-4">
          {TRAINERS.map((t, i) => {
            const active = open === t.id;
            return (
              <motion.article
                key={t.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 1.1, delay: i * 0.08, ease: SOFT }}
                onMouseEnter={() => {
                  setOpen(t.id);
                  pointer.setMode("view", t.name.split(" ")[0]);
                }}
                onMouseLeave={() => {
                  setOpen(null);
                  pointer.setMode("default");
                }}
                className="group"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-linen">
                  <Image
                    src={t.image}
                    alt={`${t.name}, ${t.role}`}
                    fill
                    sizes="(max-width:1024px) 50vw, 25vw"
                    className={cn(
                      "object-cover transition-transform duration-[1400ms]",
                      "[transition-timing-function:var(--ease-out-soft)]",
                      active ? "scale-[1.035]" : "scale-100",
                    )}
                  />
                </div>

                {/* Same reason as the arsenal caption: at two-up a long name
                    cannot shrink past its longest word, so it stacks above the
                    years rather than colliding with them. */}
                <div className="mt-5 flex flex-col gap-1.5 border-t border-ink/10 pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="min-w-0 font-display text-[1.0625rem] font-medium tracking-[-0.015em] text-ink">
                    {t.name}
                  </h3>
                  <span className="label shrink-0 text-stone">
                    {t.years} yrs
                  </span>
                </div>
                <p className="label mt-2">{t.role}</p>

                {/* the quote, revealed as a line rather than a panel */}
                <div
                  className={cn(
                    "grid transition-all duration-[900ms]",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    active
                      ? "mt-4 grid-rows-[1fr] opacity-100"
                      : "mt-0 grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="body-sm text-[13.5px] italic leading-[1.62]">
                      “{t.quote}”
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
