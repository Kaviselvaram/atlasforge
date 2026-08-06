/**
 * Shared pointer state. Like the scroll store this stays outside React so that
 * lights, camera parallax and the custom cursor can all read the same numbers
 * every frame without a single re-render.
 */

export type CursorMode =
  | "default"
  | "link"
  | "drag"
  | "view"
  | "play"
  | "text"
  | "hidden";

class PointerStore {
  /** Raw viewport pixels. */
  x = 0;
  y = 0;
  /** Normalised device coords, -1 → 1. */
  nx = 0;
  ny = 0;
  /** Eased versions, good for lights and camera. */
  ex = 0;
  ey = 0;
  down = false;
  /** Set true once a real mouse (not touch) has moved. */
  fine = false;

  mode: CursorMode = "default";
  label = "";
  private listeners = new Set<() => void>();

  setMode(mode: CursorMode, label = "") {
    if (this.mode === mode && this.label === label) return;
    this.mode = mode;
    this.label = label;
    this.listeners.forEach((l) => l());
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  update(x: number, y: number) {
    this.x = x;
    this.y = y;
    if (typeof window !== "undefined") {
      this.nx = (x / window.innerWidth) * 2 - 1;
      this.ny = -((y / window.innerHeight) * 2 - 1);
    }
  }

  /** Called once per frame by the scene to ease the smoothed values. */
  ease(l = 0.06) {
    this.ex += (this.nx - this.ex) * l;
    this.ey += (this.ny - this.ey) * l;
  }
}

export const pointer = new PointerStore();

/** Props helper: `<a {...cursor("link")}>` sets the custom cursor state. */
export const cursor = (mode: CursorMode, label = "") => ({
  onMouseEnter: () => pointer.setMode(mode, label),
  onMouseLeave: () => pointer.setMode("default"),
});
