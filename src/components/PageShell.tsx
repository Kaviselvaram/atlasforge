"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * The transition between pages.
 *
 * Short and unshowy on purpose: a visitor who clicked "Membership" wants the
 * price, not a performance. The outgoing page lifts and fades, the incoming
 * one settles from just below — about half a second end to end, which reads
 * as continuity rather than as a loading state.
 *
 * It also resets the scroll position, because a client-side route change
 * keeps whatever offset the previous page was left at.
 */
export default function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.42, ease: SOFT }}
        className="relative"
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}

/**
 * Standard top spacing for an inner page — clears the fixed masthead without
 * every page having to remember the number.
 */
export function PageTop({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`pt-[clamp(6.5rem,13vh,9rem)] ${className}`}>{children}</div>
  );
}
