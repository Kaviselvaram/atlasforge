"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import PhotoCanvas from "../gl/PhotoCanvas";
import VideoPlate from "../gl/VideoPlate";
import { cn } from "@/lib/utils";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * A full-width interval between chapters — the breath in the edit.
 *
 * Takes either a still or a clip. Both go through the same grade, so choosing
 * between them is a pacing decision rather than a visual one: film where the
 * page should still feel like it is moving, a still where it should settle.
 *
 * The push is a real camera move, not a CSS translate — the canvas re-frames
 * the source each frame rather than sliding a larger bitmap behind a window.
 */
export default function FullBleed({
  src,
  video,
  poster,
  alt,
  caption,
  meta,
  height = "tall",
}: {
  /** A still. Ignored when `video` is set. */
  src?: string;
  video?: string;
  poster?: string;
  alt: string;
  caption?: string;
  meta?: string;
  height?: "tall" | "band";
}) {
  // Memoised so the canvas binds its texture once rather than on every render.
  const sources = useMemo(() => (src ? [src] : []), [src]);

  return (
    <section
      className={cn(
        "relative z-10 w-full overflow-hidden bg-linen",
        height === "tall" ? "h-[86svh] min-h-[30rem]" : "h-[52svh] min-h-[20rem]",
      )}
    >
      {video && poster ? (
        <VideoPlate
          src={video}
          poster={poster}
          alt={alt}
          sizes="100vw"
          className="absolute inset-0 size-full"
          push={0.13}
          exposure={0.92}
          saturation={0.42}
          contrast={1.05}
        />
      ) : (
        <PhotoCanvas
          sources={sources}
          index={0}
          alt={alt}
          sizes="100vw"
          className="absolute inset-0 size-full"
          push={0.13}
          exposure={0.92}
          saturation={0.5}
          contrast={1.04}
        />
      )}

      {(caption || meta) && (
        <div className="absolute inset-x-0 bottom-0">
          {/* The caption needs its own footing — the grade alone cannot
              guarantee a dark corner on every frame of a moving plate. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper/85 to-transparent"
          />
          <div className="shell relative pb-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.1, ease: SOFT }}
              className="flex items-baseline justify-between gap-8 border-t border-ink/30 pt-4"
            >
              {caption && (
                <p className="font-display text-[clamp(1.125rem,1.9vw,1.625rem)] font-medium tracking-[-0.02em] text-ink">
                  {caption}
                </p>
              )}
              {meta && <p className="label text-ink/70">{meta}</p>}
            </motion.div>
          </div>
        </div>
      )}
    </section>
  );
}
