"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SplitText from "../ui/SplitText";
import Button from "../ui/Button";
import { Counter, Eyebrow } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { cursor } from "@/lib/pointer";
import { cn } from "@/lib/utils";
import { PLANS } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

function Tick() {
  return (
    <svg
      width="10"
      height="8"
      viewBox="0 0 10 8"
      fill="none"
      aria-hidden
      className="mt-[7px] shrink-0 text-stone"
    >
      <path d="M1 4L3.5 6.5 9 1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * SCENE 08 — MEMBERSHIP
 *
 * Three columns divided by hairlines rather than three floating cards. The
 * featured tier is marked by ink — a filled column against two on paper —
 * which is a stronger signal than a glow and costs nothing.
 */
export default function Membership() {
  const ref = useSection<HTMLElement>("membership");
  const [annual, setAnnual] = useState(false);

  return (
    <section ref={ref} id="membership" className="relative z-10 section-pad">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Membership</Eyebrow>
            <div className="display-lg mt-7 max-w-[34rem]">
              <SplitText as="h2" by="word" className="block text-ink">
                Three ways in.
              </SplitText>
            </div>
            <p className="lede mt-9 max-w-lg">
              No joining fee, no contract, no retention call when you leave.
              Cancel from the app in two taps.
            </p>
          </div>

          <div
            className="flex items-center gap-7 lg:col-span-4 lg:col-start-9 lg:justify-end"
            role="group"
            aria-label="Billing period"
          >
            {[
              { k: false, label: "Monthly" },
              { k: true, label: "Annual −15%" },
            ].map((opt) => (
              <button
                key={String(opt.k)}
                onClick={() => setAnnual(opt.k)}
                {...cursor("link")}
                aria-pressed={annual === opt.k}
                className="group relative pb-2"
              >
                <span
                  className={cn(
                    "label transition-colors duration-500",
                    annual === opt.k ? "text-ink" : "text-stone",
                  )}
                >
                  {opt.label}
                </span>
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px w-full origin-left bg-ink transition-transform duration-700",
                    "[transition-timing-function:var(--ease-out-soft)]",
                    annual === opt.k
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid border-t border-ink/12 lg:mt-24 lg:grid-cols-3">
          {PLANS.map((plan, i) => {
            const featured = !!plan.featured;
            const price = annual ? Math.round(plan.price * 0.85) : plan.price;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 1.1, delay: i * 0.09, ease: SOFT }}
                className={cn(
                  // No horizontal padding until the columns actually become
                  // columns. Stacked on a phone, a card's own inset adds to
                  // the shell's and the plan name no longer lines up with the
                  // heading above it.
                  "flex flex-col py-9 lg:p-10",
                  // The filled tier bleeds to the viewport edge on a phone and
                  // re-applies the shell's own inset, so its content stays on
                  // exactly the same left edge as every other plan while the
                  // block itself reads as a full-width band.
                  featured
                    ? "-mx-[clamp(1.5rem,5vw,6rem)] bg-ink px-[clamp(1.5rem,5vw,6rem)] text-paper lg:mx-0 lg:px-10"
                    : "border-b border-ink/12 lg:border-b-0",
                  i > 0 && !featured && "lg:border-l lg:border-ink/12",
                  i < PLANS.length - 1 && !featured && "lg:border-r-0",
                )}
              >
                <div className="flex items-baseline justify-between">
                  <span
                    className={cn(
                      "label",
                      featured ? "text-paper/55" : "text-stone",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {featured && (
                    <span className="label text-paper/55">{plan.badge}</span>
                  )}
                </div>

                <h3
                  className={cn(
                    "mt-6 font-display text-[1.875rem] lg:mt-8 font-medium tracking-[-0.03em]",
                    featured ? "text-paper" : "text-ink",
                  )}
                >
                  {plan.name}
                </h3>
                <p
                  className={cn(
                    "mt-3 max-w-[30ch] text-[14px] leading-[1.65]",
                    featured ? "text-paper/65" : "text-slate",
                  )}
                >
                  {plan.tagline}
                </p>

                <div className="mt-8 flex items-baseline gap-1.5 lg:mt-12">
                  <span
                    className={cn(
                      "font-display text-base",
                      featured ? "text-paper/55" : "text-stone",
                    )}
                  >
                    $
                  </span>
                  <span
                    className={cn(
                      "font-display text-[3.25rem] font-medium leading-none tracking-[-0.045em]",
                      featured ? "text-paper" : "text-ink",
                    )}
                  >
                    <Counter key={`${plan.id}-${annual}`} value={price} />
                  </span>
                  <span
                    className={cn(
                      "label",
                      featured ? "text-paper/55" : "text-stone",
                    )}
                  >
                    / {plan.cadence}
                  </span>
                </div>

                <ul className="mt-8 flex flex-1 flex-col gap-3.5 lg:mt-12">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className={cn(
                        "flex gap-3 text-[14px] leading-[1.6]",
                        featured ? "text-paper/80" : "text-slate",
                      )}
                    >
                      <span className={featured ? "text-paper/45" : undefined}>
                        <Tick />
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9 lg:mt-12">
                  {featured ? (
                    <a
                      href="#cta"
                      {...cursor("link")}
                      className="group flex h-[3.125rem] w-full items-center justify-center rounded-full bg-paper text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink transition-colors duration-500 hover:bg-clay hover:text-paper"
                    >
                      Start with Forge
                    </a>
                  ) : (
                    <Button
                      href="#cta"
                      variant="outline"
                      size="md"
                      className="w-full"
                    >
                      Choose {plan.name}
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="label mt-10 text-center">
          All memberships include a 14-day trial — no card held during trial
        </p>
      </div>
    </section>
  );
}
