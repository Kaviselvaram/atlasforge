/**
 * A single mutable scroll store shared by the DOM layer and the WebGL layer.
 *
 * Nothing here lives in React state on purpose: the 3D scene reads these values
 * inside `useFrame`, so a scroll must never trigger a React render. Sections
 * register their DOM node once and are re-measured on resize.
 */

export type SectionId =
  | "hero"
  | "about"
  | "programs"
  | "equipment"
  | "trainers"
  | "experience"
  | "transformations"
  | "membership"
  | "testimonials"
  | "cta";

export const SECTION_ORDER: SectionId[] = [
  "hero",
  "about",
  "programs",
  "equipment",
  "trainers",
  "experience",
  "transformations",
  "membership",
  "testimonials",
  "cta",
];

type Measured = { el: HTMLElement; start: number; end: number; height: number };

class ScrollStore {
  /** Smoothed scroll offset in px, driven by Lenis. */
  y = 0;
  /** 0 → 1 across the whole scrollable document. */
  progress = 0;
  /** px per frame, signed. */
  velocity = 0;
  /** Normalised |velocity|, 0 → 1, useful for motion-blur style effects. */
  energy = 0;
  direction: 1 | -1 = 1;
  scrollable = 1;
  vh = 0;
  vw = 0;
  /** True once the preloader has handed control to the page. */
  ready = false;

  private sections = new Map<SectionId, Measured>();

  register(id: SectionId, el: HTMLElement) {
    this.sections.set(id, { el, start: 0, end: 1, height: 1 });
    this.measure();
    return () => {
      this.sections.delete(id);
    };
  }

  measure() {
    if (typeof window === "undefined") return;
    this.vh = window.innerHeight;
    this.vw = window.innerWidth;
    this.scrollable = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const pageTop = window.scrollY;
    this.sections.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.start = r.top + pageTop;
      s.height = r.height;
      s.end = s.start + r.height;
    });
  }

  /** 0 before the section reaches the top, 1 once it has fully passed. */
  sectionProgress(id: SectionId) {
    const s = this.sections.get(id);
    if (!s) return 0;
    const span = Math.max(1, s.height - this.vh);
    return Math.min(1, Math.max(0, (this.y - s.start) / span));
  }

  /** How centred a section is in the viewport: 0 away, 1 dead centre. */
  sectionFocus(id: SectionId) {
    const s = this.sections.get(id);
    if (!s) return 0;
    const centre = s.start + s.height / 2;
    const viewCentre = this.y + this.vh / 2;
    const d = Math.abs(centre - viewCentre) / (s.height / 2 + this.vh / 2);
    return Math.max(0, 1 - d);
  }

  /**
   * Global progress (0→1) at which `id` sits `at` of the way through itself.
   * Used to place camera keyframes on real content rather than magic numbers.
   */
  keyframeAt(id: SectionId, at = 0.5) {
    const s = this.sections.get(id);
    if (!s) return 0;
    const px = s.start + (s.height - this.vh) * at;
    return Math.min(1, Math.max(0, px / this.scrollable));
  }

  has(id: SectionId) {
    return this.sections.has(id);
  }

  update(y: number, velocity: number) {
    this.y = y;
    this.velocity = velocity;
    this.direction = velocity >= 0 ? 1 : -1;
    this.progress = Math.min(1, Math.max(0, y / this.scrollable));
    const target = Math.min(1, Math.abs(velocity) / 55);
    this.energy += (target - this.energy) * 0.12;
  }
}

export const scroll = new ScrollStore();
