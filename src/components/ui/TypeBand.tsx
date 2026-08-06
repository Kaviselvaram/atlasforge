"use client";

import { cn } from "@/lib/utils";

/**
 * Type running edge to edge.
 *
 * Two registers. `bone` and `ember` fill a solid bar and set the words large
 * enough to read as a shape first — a graphic slice across full-bleed footage.
 * `rail` is the quiet one: no fill, modest size, used where the band is a
 * running rule under a headline rather than an event in itself.
 *
 * Which register to use is a question about what else is on screen. At hero
 * scale, next to a display-xl headline, a filled bar shouts over it; the rail
 * states and lets the headline lead.
 *
 * It travels slowly. At this size anything quick reads as a news ticker.
 */
export default function TypeBand({
  items,
  tone = "bone",
  duration = 48,
  reverse = false,
  className,
}: {
  items: string[];
  tone?: "bone" | "ember" | "outline" | "rail";
  duration?: number;
  reverse?: boolean;
  className?: string;
}) {
  const quiet = tone === "rail";

  const skin = {
    bone: "bg-ink text-paper",
    ember: "bg-clay text-paper",
    outline: "border-y border-ink/15 text-ink",
    rail: "text-slate",
  }[tone];

  const size = quiet
    ? "text-[clamp(0.9375rem,1.15vw,1.0625rem)] tracking-[-0.01em]"
    : "text-[clamp(2.25rem,6vw,5.5rem)] tracking-[-0.04em]";

  const run = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {items.map((word, i) => (
        <span key={`${word}-${i}`} className="flex items-center">
          <span
            className={cn(
              "whitespace-nowrap font-display font-medium leading-[1.06]",
              quiet ? "px-6" : "px-[0.22em]",
              size,
            )}
          >
            {word}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full",
              quiet
                ? "size-[3px] bg-stone"
                : "mx-[0.28em] size-[0.14em] bg-current opacity-45",
            )}
            style={quiet ? undefined : { fontSize: "clamp(2.25rem,6vw,5.5rem)" }}
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden",
        skin,
        quiet && "edge-fade-x",
        className,
      )}
      aria-hidden
    >
      <div
        className={cn("marquee-track", quiet ? "py-4" : "py-[0.1em]")}
        style={{
          ["--marquee-duration" as string]: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {run}
        {run}
      </div>
    </div>
  );
}
