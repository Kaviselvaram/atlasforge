"use client";

import { motion } from "framer-motion";
import SplitText from "../ui/SplitText";
import Button from "../ui/Button";
import PhotoCanvas from "../gl/PhotoCanvas";
import { useSection } from "@/hooks/useSection";
import { cursor } from "@/lib/pointer";
import { unsplash } from "@/lib/utils";
import { BRAND } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/** Stable across renders — the canvas binds its texture once on mount. */
const CLOSING_PLATE = [unsplash("photo-1584464491033-06628f3a6b7b", 1600)];

const Arrow = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
    <path d="M1 6.5h10M7 2.5l4 4-4 4" stroke="currentColor" strokeWidth="1.1" />
  </svg>
);

/**
 * SCENE 10 — THE CLOSE
 *
 * Deliberately the mirror of the hero: type on paper at the left, one plate
 * bleeding off the right. The film opens and closes on the same composition,
 * which is what makes it read as one piece rather than a stack of sections.
 */
export default function FinalCTA() {
  const ref = useSection<HTMLElement>("cta");

  return (
    <section
      ref={ref}
      id="cta"
      className="relative z-10 flex min-h-svh flex-col justify-center overflow-hidden py-[clamp(7rem,15vh,11rem)]"
    >
      {/* Inset from the top so the masthead always sits on clean paper.
          Rendered through the compositor rather than as a bare image: this
          was the last bright rectangle on the site and read as a hole punched
          through the page. Graded, it belongs to the same roll as the rest. */}
      <div className="absolute right-0 top-[clamp(5.5rem,13vh,8rem)] bottom-0 hidden w-[38%] overflow-hidden bg-linen lg:block">
        <PhotoCanvas
          sources={CLOSING_PLATE}
          index={0}
          alt="A member working the bag in the level two studio"
          sizes="40vw"
          className="size-full"
          push={0.1}
          exposure={0.74}
          saturation={0.3}
          contrast={1.06}
        />
      </div>

      <div className="shell relative">
        <div className="lg:max-w-[54%]">
          <div className="flex items-center gap-4">
            <span className="size-1.5 rounded-full bg-clay" />
            <span className="label text-ink">
              Enrolment — 41 places remaining
            </span>
          </div>

          <h2 className="display-xl mt-12 max-w-[40rem]">
            <SplitText by="word" className="block text-ink">
              Forge
            </SplitText>
            <SplitText by="word" delay={0.07} className="block text-stone">
              yourself.
            </SplitText>
          </h2>

          <div className="mt-16 border-t border-ink/12 pt-10">
            <p className="lede max-w-md">
              Fourteen days, no card, no call. Walk the three floors, take a
              session with a lead coach, and decide on the way out.
            </p>

            <div className="mt-10 flex flex-col items-start gap-8 sm:flex-row sm:items-center">
              <Button href="#membership" size="lg" icon={<Arrow />}>
                Begin the trial
              </Button>
              <a
                href={`tel:${BRAND.phone.replace(/\s/g, "")}`}
                {...cursor("link")}
                className="flex flex-col"
              >
                <span className="label">or speak to someone</span>
                <span className="link-underline mt-1.5 font-display text-[1.0625rem] font-medium tracking-[-0.012em] text-ink">
                  {BRAND.phone}
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* mobile plate */}
        <motion.div
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.4, ease: SOFT }}
          className="relative mt-16 aspect-[4/3] w-full overflow-hidden bg-linen lg:hidden"
        >
          <PhotoCanvas
            sources={CLOSING_PLATE}
            index={0}
            alt="A member working the bag in the level two studio"
            sizes="100vw"
            className="size-full"
            push={0.08}
            exposure={0.74}
            saturation={0.3}
            contrast={1.06}
          />
        </motion.div>
      </div>
    </section>
  );
}
