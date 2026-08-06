"use client";

import { motion } from "framer-motion";
import SplitText from "../ui/SplitText";
import Button from "../ui/Button";
import { cursor } from "@/lib/pointer";
import { BRAND } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

const Arrow = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
    <path d="M1 6.5h10M7 2.5l4 4-4 4" stroke="currentColor" strokeWidth="1.1" />
  </svg>
);

/**
 * The close, used at the foot of every page.
 *
 * One offer, one button, one phone number. Repeating the same block on each
 * page means a visitor never has to navigate back to act — wherever they
 * finish reading, the way in is directly underneath.
 */
export default function Enquire() {
  return (
    <section
      id="enquire"
      className="relative z-10 border-t border-ink/12 py-[clamp(4rem,11vh,8rem)]"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="size-1.5 rounded-full bg-clay" />
          <span className="label text-ink">
            Enrolment — 41 places remaining
          </span>
        </div>

        <h2 className="mt-8 max-w-[20ch]">
          <SplitText
            by="word"
            className="block font-display text-[clamp(2rem,5.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink"
          >
            Fourteen days. No card, no call.
          </SplitText>
        </h2>

        <p className="lede mt-7 max-w-[34rem]">
          Walk the three floors, take a session with a lead coach, and decide on
          the way out.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: SOFT }}
          className="mt-10 flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:gap-10"
        >
          <Button
            href="/membership"
            size="lg"
            icon={<Arrow />}
            className="w-full sm:w-auto"
          >
            Begin the trial
          </Button>

          <a
            href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
            {...cursor("link")}
            className="flex flex-col py-1"
          >
            <span className="label">or speak to someone</span>
            <span className="link-underline mt-1.5 font-display text-[1.0625rem] font-medium tracking-[-0.012em] text-ink">
              {BRAND.phone}
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
