"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Media queries read through `useSyncExternalStore` rather than an effect that
 * calls `setState` on mount. The store form gives React the browser value on
 * the very first client render instead of a hydration pass at the wrong
 * breakpoint followed by a correcting re-render.
 */
export function useMedia(query: string, serverValue = false) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
}

export const useIsMobile = () => useMedia("(max-width: 767px)");
export const useIsCoarse = () => useMedia("(pointer: coarse)");
export const useIsFinePointer = () => useMedia("(pointer: fine)");
export const useReducedMotion = () =>
  useMedia("(prefers-reduced-motion: reduce)");

/** Subscribes to nothing — the answer cannot change during a session. */
const noopSubscribe = () => () => {};

/**
 * A coarse GPU-tier guess used to scale the 3D scene down on weak devices.
 * 0 = keep it simple, 1 = mid, 2 = full cinematic.
 */
export function useQualityTier() {
  const getSnapshot = useCallback(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    const narrow = window.innerWidth < 768;
    const mem = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;

    let t = 2;
    if (narrow || coarse) t = 1;
    if (cores <= 4 || (mem !== undefined && mem <= 4)) t = Math.min(t, 1);
    if (reduced || cores <= 2) t = 0;
    return t;
  }, []);

  return useSyncExternalStore(noopSubscribe, getSnapshot, () => 2);
}

/**
 * Reads a browser-only value once, without a mount-time `setState`.
 * `server` is what SSR and the hydration pass see.
 */
export function useClientValue<T>(read: () => T, server: T) {
  return useSyncExternalStore(noopSubscribe, read, () => server);
}
