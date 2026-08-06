"use client";

import Magnetic from "./Magnetic";
import { cursor } from "@/lib/pointer";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "solid" | "outline" | "quiet";
  size?: "sm" | "md" | "lg";
  className?: string;
  icon?: React.ReactNode;
};

/**
 * The house control.
 *
 * One idea: the label shuttles up and its duplicate arrives from below while
 * the surface inverts. No ripple, no glow, no scale pop — the previous pass
 * had all three at once, which is three ideas competing inside a 52px pill.
 */
export default function Button({
  children,
  href,
  onClick,
  variant = "solid",
  size = "md",
  className,
  icon,
}: Props) {
  const sizes = {
    sm: "h-10 px-5 text-[11px]",
    md: "h-[3.125rem] px-8 text-[11.5px]",
    lg: "h-[3.75rem] px-10 text-xs",
  }[size];

  const skins = {
    solid: "bg-ink text-paper",
    outline: "border border-ink/18 text-ink hover:border-ink/40",
    quiet: "text-slate hover:text-ink",
  }[variant];

  const Tag = href ? "a" : "button";

  return (
    <Magnetic strength={0.22}>
      <Tag
        href={href}
        onClick={onClick}
        {...cursor("link")}
        className={cn(
          "group relative isolate inline-flex items-center justify-center gap-3 overflow-hidden rounded-full",
          "font-medium uppercase tracking-[0.14em] transition-colors duration-700",
          "[transition-timing-function:var(--ease-out-soft)] will-change-transform",
          sizes,
          skins,
          className,
        )}
      >
        {/* the surface that arrives from below */}
        {variant !== "quiet" && (
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 -z-10 translate-y-full rounded-full transition-transform duration-700",
              "[transition-timing-function:var(--ease-out-soft)] group-hover:translate-y-0",
              variant === "solid" ? "bg-clay" : "bg-ink",
            )}
          />
        )}

        <span className="relative block overflow-hidden">
          <span
            className={cn(
              "block transition-transform duration-700 [transition-timing-function:var(--ease-out-soft)]",
              "group-hover:-translate-y-full",
              variant === "outline" && "group-hover:text-paper",
            )}
          >
            {children}
          </span>
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 block translate-y-full transition-transform duration-700",
              "[transition-timing-function:var(--ease-out-soft)] group-hover:translate-y-0",
              variant === "outline" ? "text-paper" : "text-paper",
            )}
          >
            {children}
          </span>
        </span>

        {icon && (
          <span
            className={cn(
              "relative transition-transform duration-700 [transition-timing-function:var(--ease-out-soft)]",
              "group-hover:translate-x-1",
              variant === "outline" && "group-hover:text-paper",
            )}
          >
            {icon}
          </span>
        )}
      </Tag>
    </Magnetic>
  );
}
