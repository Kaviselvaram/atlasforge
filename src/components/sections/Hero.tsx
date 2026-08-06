"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import SplitText from "../ui/SplitText";
import Button from "../ui/Button";
import VideoPlate from "../gl/VideoPlate";
import { useSection } from "@/hooks/useSection";
import { useIsMobile } from "@/hooks/useMedia";
import { BRAND } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * ARRIVAL
 *
 * Four things and nothing else: where this is, what it is, one line of why,
 * one way in. Everything that used to crowd this frame — the statistics, the
 * running discipline rail, a second button — now lives further down the page
 * or on the page it belongs to.
 *
 * The footage is graded almost to monochrome in the shader; the source has a
 * heavy violet LED wash, and desaturating turns the room back into the steel
 * and concrete it actually is.
 *
 * Two cuts, framed for the device rather than cropped from one master, and
 * carrying different exposures because they were shot in different light.
 */
export default function Hero() {
  const ref = useSection<HTMLElement>("hero");
  const isMobile = useIsMobile();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      id="hero"
      className="relative z-10 flex min-h-svh flex-col overflow-hidden"
    >
      <div className="absolute inset-0">
        <VideoPlate
          key={isMobile ? "m" : "d"}
          src={isMobile ? "/video/hall-vertical.mp4" : "/video/racks.mp4"}
          poster={isMobile ? "/video/hall-vertical.jpg" : "/video/racks.jpg"}
          alt="The strength floor at Atlas Forge"
          className="size-full"
          push={0.12}
          vignette={0.5}
          saturation={0.16}
          contrast={1.06}
          exposure={isMobile ? 1.2 : 0.9}
          sizes="100vw"
          priority
        />
      </div>

      {/* Legibility, weighted to where the type sits and nowhere else. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-paper/45 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-paper/65 to-transparent"
      />

      {/* The empty upper half is the point — it is what lets the room read as
          a room rather than a texture behind a headline. */}
      <div className="flex-1" />

      <motion.div
        style={{ y: textY, opacity: fade }}
        className="shell relative pb-[clamp(3.5rem,9vh,6rem)]"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.9, ease: SOFT }}
          className="flex items-center gap-4"
        >
          <span className="label text-ink">Est. 2019</span>
          <span className="h-px w-8 bg-ink/25" />
          <span className="label text-slate">{BRAND.city}</span>
        </motion.div>

        <h1 className="display-xl mt-7 max-w-[68rem] text-ink">
          <SplitText by="word" onMount delay={0.3} className="block">
            Forge your
          </SplitText>
          <SplitText by="word" onMount delay={0.41} className="block">
            strongest self.
          </SplitText>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.9, ease: SOFT }}
          className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="lede max-w-[30rem]">
            A three-floor strength facility in {BRAND.city}, engineered so that
            motivation becomes unnecessary.
          </p>
          <Button href="/membership" size="lg" className="w-full sm:w-auto">
            Enquire
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
