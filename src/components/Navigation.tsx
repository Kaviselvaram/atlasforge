"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Magnetic from "./ui/Magnetic";
import { cursor, pointer } from "@/lib/pointer";
import { scroll } from "@/lib/scroll";
import { BRAND, NAV } from "@/lib/data";
import { cn } from "@/lib/utils";

const SOFT = [0.22, 1, 0.36, 1] as const;

/**
 * A masthead for a small site of short pages.
 *
 * The active item comes from the route, not from measuring which section owns
 * the viewport — that machinery existed because the whole site used to be one
 * scroll. A route is an unambiguous answer to "where am I".
 *
 * It hides on the way down and returns the moment you reverse, so reading is
 * never framed by chrome but the way out is always half a gesture away.
 */
export default function Navigation() {
  const [condensed, setCondensed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const y = scroll.y;
      setCondensed(y > 24);
      setHidden(y > scroll.vh * 0.8 && y > lastY.current + 2);
      lastY.current = y;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", open);
    return () => document.documentElement.classList.remove("lenis-stopped");
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: hidden && !open ? -100 : 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: SOFT, delay: 0.1 }}
        className="fixed inset-x-0 top-0 z-[100]"
      >
        <div
          className={cn(
            "transition-colors duration-500 [transition-timing-function:var(--ease-out-soft)]",
            condensed || open
              ? "frost border-b border-ink/10"
              : "border-b border-transparent",
          )}
        >
          <div className="shell flex h-16 items-center justify-between sm:h-[4.5rem]">
            <Magnetic strength={0.14}>
              <Link
                href="/"
                {...cursor("link")}
                className="flex items-baseline gap-2.5"
                aria-label={`${BRAND.name} ${BRAND.sub}, home`}
              >
                <span className="font-display text-[17px] font-medium tracking-[-0.02em] text-ink">
                  {BRAND.name}
                </span>
                <span className="label hidden sm:block">{BRAND.sub}</span>
              </Link>
            </Magnetic>

            <nav className="hidden items-center gap-9 lg:flex">
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onMouseEnter={() => pointer.setMode("link")}
                    onMouseLeave={() => pointer.setMode("default")}
                    aria-current={active ? "page" : undefined}
                    className="group relative py-1"
                  >
                    <span
                      className={cn(
                        "label transition-colors duration-500",
                        active ? "text-ink" : "text-slate",
                      )}
                    >
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-ink transition-transform duration-500",
                        "[transition-timing-function:var(--ease-out-soft)]",
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Magnetic strength={0.16}>
                <Link
                  href="/membership"
                  {...cursor("link")}
                  className="group relative hidden overflow-hidden rounded-full bg-ink px-6 py-2.5 sm:block"
                >
                  <span className="absolute inset-0 translate-y-full bg-clay transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:translate-y-0" />
                  <span className="relative block overflow-hidden">
                    <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-paper transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:-translate-y-full">
                      Enquire
                    </span>
                    <span
                      aria-hidden
                      className="absolute inset-0 block translate-y-full text-[11px] font-medium uppercase tracking-[0.14em] text-paper transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:translate-y-0"
                    >
                      Enquire
                    </span>
                  </span>
                </Link>
              </Magnetic>

              <button
                onClick={() => setOpen((o) => !o)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                {...cursor("link")}
                // 44px minimum touch target.
                className="relative -mr-2 flex size-11 items-center justify-center lg:hidden"
              >
                <span className="relative block h-2.5 w-6">
                  <span
                    className={cn(
                      "absolute left-0 h-px w-full bg-ink transition-all duration-400",
                      "[transition-timing-function:var(--ease-out-soft)]",
                      open ? "top-1 rotate-45" : "top-0",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 h-px w-full bg-ink transition-all duration-400",
                      "[transition-timing-function:var(--ease-out-soft)]",
                      open ? "top-1 -rotate-45" : "top-2.5",
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu. The whole point of the restructure is that this is the
          primary way most visitors move, so it gets the full screen and real
          touch targets rather than a cramped dropdown. */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: SOFT }}
            className="fixed inset-0 z-[95] flex flex-col justify-center bg-paper lg:hidden"
          >
            <nav className="shell flex flex-col">
              {NAV.map((item, i) => (
                <div key={item.href} className="overflow-hidden border-b border-ink/10">
                  <motion.div
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%", transition: { duration: 0.3 } }}
                    transition={{ delay: 0.06 + i * 0.05, duration: 0.7, ease: SOFT }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline gap-5 py-5"
                    >
                      <span className="label text-stone">0{i + 1}</span>
                      <span className="flex-1">
                        <span className="display-md block text-ink">
                          {item.label}
                        </span>
                        <span className="label mt-2 block normal-case tracking-normal">
                          {item.blurb}
                        </span>
                      </span>
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="shell mt-10"
            >
              <Link
                href="/membership"
                onClick={() => setOpen(false)}
                className="flex h-14 w-full items-center justify-center rounded-full bg-ink text-[11.5px] font-medium uppercase tracking-[0.14em] text-paper"
              >
                Enquire
              </Link>
              <p className="body-sm mt-8">
                {BRAND.address}
                <br />
                {BRAND.phone}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
