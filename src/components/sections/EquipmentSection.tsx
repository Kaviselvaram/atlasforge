"use client";

import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import SplitText from "../ui/SplitText";
import PhotoCanvas from "../gl/PhotoCanvas";
import { Eyebrow } from "../ui/Bits";
import { useSection } from "@/hooks/useSection";
import { useIsMobile } from "@/hooks/useMedia";
import { cn } from "@/lib/utils";
import { EQUIPMENT } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/** Stable across renders — the canvas binds these textures once on mount. */
const PLATES = EQUIPMENT.map((e) => e.image);

/**
 * SCENE 04 — THE ARSENAL
 *
 * A catalogue, not a viewer. The page pins, one plate holds the frame, and
 * the specification is set as a table beside it — the way a supplier's
 * printed catalogue would set it.
 *
 * This replaced a procedural WebGL turntable. However carefully a lathe and
 * a generated knurl map are tuned, they are a simulation of a product; a
 * photograph of the product is the product. It also took `three`, `drei`,
 * `fiber` and `postprocessing` out of the bundle entirely.
 */
export default function EquipmentSection() {
  const ref = useSection<HTMLElement>("equipment");
  const [active, setActive] = useState(0);
  const isMobile = useIsMobile();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    // Only the pinned desktop layout advances on scroll. On mobile the
    // section is a normal block, so this would fight the tapped selection
    // and leave the plate showing a different piece from the caption.
    if (isMobile) return;
    const unsub = scrollYProgress.on("change", (p) => {
      const i = Math.round(
        Math.min(1, Math.max(0, (p - 0.08) / 0.84)) * (EQUIPMENT.length - 1),
      );
      setActive((prev) => (prev === i ? prev : i));
    });
    return () => unsub();
  }, [scrollYProgress, isMobile]);


  /**
   * Compact on purpose. This section pins to the viewport, so the heading has
   * to share one screen with the plate, the specification and the index —
   * a display-lg here wraps to three lines and eats the plate.
   */
  const Heading = (
    <>
      <Eyebrow>The arsenal</Eyebrow>
      <div className="display-md mt-7 max-w-[32rem]">
        <SplitText as="h2" by="word" className="block text-ink">
          Iron you can trust
        </SplitText>
        <SplitText as="h2" by="word" delay={0.06} className="block text-stone">
          with a triple.
        </SplitText>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <section ref={ref} id="equipment" className="relative z-10 section-pad">
        <div className="shell">{Heading}</div>

        <PhotoCanvas
          sources={PLATES}
          index={active}
          className="mt-12 aspect-[4/3] w-full bg-linen"
          push={0.05}
          exposure={0.72}
          saturation={0.32}
          contrast={1.04}
        />

        <div className="no-bar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(1.5rem,5vw,6rem)] pb-2">
          {EQUIPMENT.map((e, i) => (
            <button
              key={e.id}
              onClick={() => setActive(i)}
              className={cn(
                "w-[74vw] shrink-0 snap-center border-t pt-5 text-left transition-opacity duration-500",
                i === active
                  ? "border-ink opacity-100"
                  : "border-ink/12 opacity-45",
              )}
            >
              <p className="label">
                {String(i + 1).padStart(2, "0")} — {e.origin}
              </p>
              <h3 className="mt-4 font-display text-2xl font-medium tracking-[-0.025em] text-ink">
                {e.name}
              </h3>
              <p className="body-sm mt-3">{e.detail}</p>
              <p className="label mt-5 text-ink">{e.spec}</p>
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      id="equipment"
      className="relative z-10"
      style={{ height: `${EQUIPMENT.length * 72}vh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="shell flex items-start justify-between gap-10 pt-[clamp(6rem,13vh,8.5rem)]">
          <div>{Heading}</div>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="font-display text-[2.75rem] font-medium leading-none tracking-[-0.04em] text-ink tabular-nums">
              {String(active + 1).padStart(2, "0")}
            </span>
            <span className="label text-stone">
              / {String(EQUIPMENT.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="shell grid flex-1 grid-cols-12 items-center gap-12 pt-6">
          {/* The plate. One canvas holds all six; changing the selection
              dissolves through a noise field rather than cross-fading. */}
          <div className="col-span-6 h-[46vh] max-h-[28rem]">
            <PhotoCanvas
              sources={PLATES}
              index={active}
              className="size-full bg-linen"
              push={0.06}
              exposure={0.72}
              saturation={0.32}
              contrast={1.04}
            />
          </div>

          {/* the specification */}
          <div className="col-span-5 col-start-8">
            <div className="relative h-[19rem]">
              {EQUIPMENT.map((e, i) => (
                <motion.div
                  key={e.id}
                  animate={{
                    opacity: i === active ? 1 : 0,
                    y: i === active ? 0 : i < active ? -14 : 14,
                  }}
                  transition={{ duration: 0.8, ease: SOFT }}
                  className="absolute inset-0"
                  style={{ pointerEvents: i === active ? "auto" : "none" }}
                >
                  <p className="label">{e.origin}</p>
                  <h3 className="mt-6 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-medium leading-[1.04] tracking-[-0.03em] text-ink">
                    {e.name}
                  </h3>
                  <p className="body-sm mt-5 max-w-[36ch]">{e.detail}</p>

                  <dl className="mt-10 flex flex-col">
                    {[
                      ["Specification", e.spec],
                      ["Rated to", `${e.weight} kg`],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-baseline justify-between gap-6 border-t border-ink/10 py-4"
                      >
                        <dt className="label">{k}</dt>
                        <dd className="font-display text-[15px] font-medium text-ink">
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="shell pb-12">
          <div className="flex items-center gap-2">
            {EQUIPMENT.map((e, i) => (
              <span
                key={e.id}
                className={cn(
                  "h-px flex-1 transition-colors duration-700",
                  "[transition-timing-function:var(--ease-out-soft)]",
                  i <= active ? "bg-ink" : "bg-ink/12",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
