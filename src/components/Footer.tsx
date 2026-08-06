"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cursor } from "@/lib/pointer";
import { BRAND, NAV } from "@/lib/data";

const SOFT = [0.22, 1, 0.36, 1] as const;
const SOCIAL = ["Instagram", "Journal", "Careers"];

/** Local time in the gym's own city — a quiet sign the room is real. */
function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Kolkata",
        }).format(new Date()),
      );
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="label text-ink">{time || "--:--"}</span>;
}

export default function Footer() {
  return (
    <footer className="relative z-10 bg-paper">
      <div className="shell">
        <div className="rule pt-14">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-display text-[1.375rem] font-medium tracking-[-0.02em] text-ink">
                {BRAND.name} {BRAND.sub}
              </p>
              <p className="body-sm mt-5 max-w-xs">{BRAND.address}</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="label">{BRAND.city}</span>
                <span className="h-px w-4 bg-ink/20" />
                <Clock />
              </div>
            </div>

            <nav className="md:col-span-3">
              <p className="label mb-6">Index</p>
              <ul className="flex flex-col gap-3">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      {...cursor("link")}
                      className="link-underline body-sm text-ink"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-4">
              <p className="label mb-6">Elsewhere</p>
              <ul className="flex flex-col gap-3">
                {SOCIAL.map((s) => (
                  <li key={s}>
                    <a
                      href="#hero"
                      {...cursor("link")}
                      className="link-underline body-sm text-ink"
                    >
                      {s}
                    </a>
                  </li>
                ))}
              </ul>

              <a
                href={`mailto:${BRAND.email}`}
                {...cursor("link")}
                className="link-underline mt-9 inline-block font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-ink"
              >
                {BRAND.email}
              </a>
            </div>
          </div>

          {/* The oversized wordmark that used to sit here was a full extra
              screen of height, and it now appears on every page of the site
              rather than once at the very bottom of one. */}
          <div className="rule mt-14 flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="label">
              © {new Date().getFullYear()} {BRAND.name} {BRAND.sub} — a concept
              design piece
            </p>
            <div className="flex gap-8">
              {["Privacy", "Terms", "Accessibility"].map((l) => (
                <a
                  key={l}
                  href="#hero"
                  {...cursor("link")}
                  className="link-underline label"
                >
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
