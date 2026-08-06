"use client";

import { useEffect, useRef } from "react";
import { scroll, type SectionId } from "@/lib/scroll";

/**
 * Registers a section with the scroll store so the camera rig can place its
 * keyframes on real measured content instead of hard-coded scroll fractions.
 */
export function useSection<T extends HTMLElement = HTMLElement>(id: SectionId) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const unregister = scroll.register(id, el);

    // Sections often grow once fonts and images land.
    const ro = new ResizeObserver(() => scroll.measure());
    ro.observe(el);

    return () => {
      ro.disconnect();
      unregister();
    };
  }, [id]);

  return ref;
}
