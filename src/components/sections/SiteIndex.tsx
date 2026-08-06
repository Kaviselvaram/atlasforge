"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { pointer } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { NAV, STATS } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

const Arrow = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path
      d="M1 11L11 1M11 1H3.5M11 1v7.5"
      stroke="currentColor"
      strokeWidth="1"
    />
  </svg>
);

/**
 * The whole site on one screen.
 *
 * This is the home page's real job. Most visitors arrive wanting one specific
 * fact — the price, who coaches, what is on the floor — and the fastest route
 * to it is a list of the five places that fact could be, each with a line
 * saying what is there. Every row is a full-width link with a 72px touch
 * target, which is the shape this needs on a phone.
 */
export default function SiteIndex() {
  return (
    <section className="relative z-10 pb-[clamp(4rem,10vh,7rem)] pt-[clamp(3.5rem,9vh,6rem)]">
      <div className="shell">
        <ul className="border-t border-ink/12">
          {NAV.map((item, i) => (
            <motion.li
              key={item.href}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: SOFT }}
              className="border-b border-ink/12"
            >
              <Link
                href={item.href}
                onMouseEnter={() => pointer.setMode("link")}
                onMouseLeave={() => pointer.setMode("default")}
                className="group flex items-center gap-5 py-6 sm:gap-8 sm:py-7"
              >
                <span className="label w-6 shrink-0 text-stone">
                  0{i + 1}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block font-display text-[clamp(1.5rem,4.4vw,2.25rem)] font-medium",
                      "leading-[1.1] tracking-[-0.028em] text-ink",
                      "transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)]",
                      "sm:group-hover:translate-x-2",
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="body-sm mt-1.5 block text-[13.5px]">
                    {item.blurb}
                  </span>
                </span>

                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full",
                    "border border-ink/15 text-ink transition-all duration-500",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    "group-hover:border-ink group-hover:bg-ink group-hover:text-paper",
                  )}
                >
                  <Arrow />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>

        {/* The numbers, moved off the hero so it could breathe. */}
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: i * 0.06, ease: SOFT }}
            >
              <dd className="font-display text-[clamp(1.75rem,4vw,2.25rem)] font-medium leading-none tracking-[-0.03em] text-ink">
                {s.value}
                <span className="text-stone">{s.suffix}</span>
              </dd>
              <dt className="label mt-2.5">{s.label}</dt>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
