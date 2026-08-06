"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  createQuadRenderer,
  createTexture,
  loadImage,
  optimizedSrc,
  pickWidth,
  type QuadRenderer,
} from "@/lib/gl";
import { cn, damp } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useMedia";

/**
 * A photograph rendered through WebGL so that scroll can act as a camera.
 *
 * Three things happen in one pass, which is the whole reason this is not a
 * stack of DOM layers: the plate pushes in as the section crosses the
 * viewport, one photograph dissolves into the next through a noise field
 * rather than cross-fading, and grain plus a hair of lateral chromatic
 * aberration are applied to the composite — so the grain sits *in* the image
 * instead of on a div above it.
 *
 * The real photograph is always in the DOM underneath as a plain `next/image`.
 * That is what paints first and what LCP measures; the canvas fades in over it
 * once the first frame is on screen. If WebGL is unavailable, the shader fails
 * to compile, or the visitor prefers reduced motion, nothing fades in and the
 * photograph is simply the page — no error path, no fallback branch.
 *
 * It renders on demand. When nothing is moving, nothing draws.
 */

const FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform float uFromAspect;
uniform float uToAspect;
uniform float uBoxAspect;
uniform float uProgress;     // 0 = from, 1 = to
uniform float uZoom;         // 1 = fit, >1 pushed in
uniform vec2  uPan;
uniform float uGrain;
uniform float uAberration;
uniform float uVignette;
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform float uSeed;

// Cheap value noise. Two octaves is plenty for a dissolve edge.
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}
float fbm(vec2 p) {
  return vnoise(p) * 0.65 + vnoise(p * 2.3) * 0.35;
}

// object-fit: cover, in UV space.
vec2 cover(vec2 uv, float texAspect, float boxAspect, float zoom, vec2 pan) {
  vec2 s = boxAspect > texAspect
    ? vec2(1.0, texAspect / boxAspect)
    : vec2(boxAspect / texAspect, 1.0);
  return (uv - 0.5) * s / zoom + 0.5 + pan;
}

// Samples with a lateral RGB split that grows toward the frame edge.
vec3 sampleShifted(sampler2D tex, vec2 uv, float amount) {
  vec2 dir = uv - 0.5;
  vec3 c;
  c.r = texture(tex, uv + dir * amount).r;
  c.g = texture(tex, uv).g;
  c.b = texture(tex, uv - dir * amount).b;
  return c;
}

void main() {
  float p = uProgress;
  float activity = sin(clamp(p, 0.0, 1.0) * 3.14159265);
  float n = fbm(vUv * 3.0 + uSeed);

  vec2 uvFrom = cover(vUv, uFromAspect, uBoxAspect, uZoom, uPan);
  vec2 uvTo   = cover(vUv, uToAspect,   uBoxAspect, uZoom, uPan);
  uvFrom += vec2(0.0,  activity * 0.020 * (n - 0.5));
  uvTo   += vec2(0.0, -activity * 0.020 * (n - 0.5));

  float ab = uAberration + activity * 0.0016;

  vec3 col;
  if (p <= 0.001) {
    col = sampleShifted(uFrom, uvFrom, ab);
  } else if (p >= 0.999) {
    col = sampleShifted(uTo, uvTo, ab);
  } else {
    // Each region crosses at its own moment, so the edge reads as a wipe
    // through the material rather than a global fade.
    float m = smoothstep(n - 0.22, n + 0.22, p);
    col = mix(sampleShifted(uFrom, uvFrom, ab),
              sampleShifted(uTo, uvTo, ab), m);
  }

  /**
   * The grade. A product shot on seamless white is the one bright rectangle
   * on a carbon page and reads as a hole punched through it; pulling the
   * exposure and saturation down turns it into a grey-card studio plate that
   * belongs to the same roll of film as the in-situ frames.
   */
  col *= uExposure;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col = clamp(col, 0.0, 1.0);

  // On dark stock the plate is the brightest thing on the page. A gentle
  // corner falloff seats it into the ground instead of leaving it floating
  // as a lit rectangle — the same reason a print is matted, not taped on.
  vec2 d = (vUv - 0.5) * vec2(1.0, 0.92);
  float vig = 1.0 - smoothstep(0.28, 0.78, dot(d, d) * 2.0) * uVignette;
  col *= vig;

  col += (hash(vUv * 900.0 + uSeed) - 0.5) * uGrain;
  outColor = vec4(col, 1.0);
}`;

const UNIFORMS = [
  "uFrom",
  "uTo",
  "uFromAspect",
  "uToAspect",
  "uBoxAspect",
  "uProgress",
  "uZoom",
  "uPan",
  "uGrain",
  "uAberration",
  "uVignette",
  "uExposure",
  "uContrast",
  "uSaturation",
  "uSeed",
];

type Plate = { tex: WebGLTexture; aspect: number };

export default function PhotoCanvas({
  sources,
  index,
  alt = "",
  className,
  /** How far the plate pushes in across its travel through the viewport. */
  push = 0.09,
  grain = 0.03,
  aberration = 0.0006,
  vignette = 0.34,
  exposure = 1,
  contrast = 1,
  saturation = 1,
  sizes = "100vw",
  priority = false,
}: {
  sources: string[];
  index: number;
  alt?: string;
  className?: string;
  push?: number;
  grain?: number;
  aberration?: number;
  vignette?: number;
  /** Grade. Applied in the shader so every plate shares one key. */
  exposure?: number;
  contrast?: number;
  saturation?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(index);
  const reduced = useReducedMotion();

  // The effect body runs once; this is how it sees a live selection.
  useEffect(() => {
    target.current = index;
  }, [index]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = holder.current;
    if (!canvas || !box || reduced) return;

    const r: QuadRenderer | null = createQuadRenderer(canvas, FRAG, UNIFORMS);
    if (!r) return; // no WebGL2, or the shader did not compile — keep the img

    const { gl, u } = r;
    gl.useProgram(r.program);
    gl.uniform1i(u.uFrom, 0);
    gl.uniform1i(u.uTo, 1);
    gl.uniform1f(u.uGrain, grain);
    gl.uniform1f(u.uAberration, aberration);
    gl.uniform1f(u.uVignette, vignette);
    gl.uniform1f(u.uExposure, exposure);
    gl.uniform1f(u.uContrast, contrast);
    gl.uniform1f(u.uSaturation, saturation);
    gl.uniform1f(u.uSeed, Math.random() * 10);

    const plates: (Plate | null)[] = sources.map(() => null);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let disposed = false;
    let visible = false;
    let raf = 0;
    let prev = performance.now();
    let shown = false;

    let from = target.current;
    let to = target.current;
    let progress = 1;
    let zoom = 1;
    let panY = 0;
    let dirty = true;

    const ensure = async (i: number) => {
      if (disposed || plates[i] || !sources[i]) return;
      const width = pickWidth(box.getBoundingClientRect().width || 800, dpr);
      try {
        const img = await loadImage(optimizedSrc(sources[i], width));
        if (disposed) return;
        const tex = createTexture(gl, img);
        if (!tex) return;
        plates[i] = { tex, aspect: img.naturalWidth / img.naturalHeight };
        dirty = true;
      } catch {
        /* one missing plate should not take the canvas down */
      }
    };

    void ensure(to);
    // Warm the next plate so a selection change never waits on the network.
    void ensure(to + 1 < sources.length ? to + 1 : 0);

    const render = () => {
      const a = plates[from] ?? plates[to];
      const b = plates[to] ?? plates[from];
      if (!a || !b) return;

      const rect = box.getBoundingClientRect();
      r.resize(dpr);
      gl.useProgram(r.program);
      r.texture(0, a.tex);
      r.texture(1, b.tex);
      gl.uniform1f(u.uFromAspect, a.aspect);
      gl.uniform1f(u.uToAspect, b.aspect);
      gl.uniform1f(u.uBoxAspect, rect.width / Math.max(1, rect.height));
      gl.uniform1f(u.uProgress, plates[to] ? progress : 1);
      gl.uniform1f(u.uZoom, zoom);
      gl.uniform2f(u.uPan, 0, panY);
      r.draw();

      if (!shown) {
        shown = true;
        canvas.style.opacity = "1";
      }
    };

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (visible) {
        const rect = box.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // -1 entering from below, 0 centred, 1 leaving past the top.
        const travel = ((vh - rect.top) / (vh + rect.height)) * 2 - 1;

        // Scroll is the dolly: the plate pushes in as it crosses the frame.
        const wantZoom = 1 + push * (1 - Math.abs(travel) * 0.55);
        const wantPan = travel * push * 0.16;
        const nz = damp(zoom, wantZoom, 0.08, dt);
        const np = damp(panY, wantPan, 0.08, dt);
        if (Math.abs(nz - zoom) > 1e-5 || Math.abs(np - panY) > 1e-5) dirty = true;
        zoom = nz;
        panY = np;
      }

      if (target.current !== to) {
        from = to;
        to = target.current;
        progress = 0;
        void ensure(to);
        void ensure(to + 1 < sources.length ? to + 1 : 0);
        dirty = true;
      }

      if (progress < 1) {
        progress = Math.min(1, progress + dt / 0.9);
        dirty = true;
      }

      if (dirty) {
        render();
        dirty = false;
      }
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
          prev = performance.now();
          raf = requestAnimationFrame(frame);
        } else if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    io.observe(box);

    const onResize = () => {
      dirty = true;
    };
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      io.disconnect();
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      plates.forEach((p) => p && gl.deleteTexture(p.tex));
      r.destroy();
    };
    // `sources` is a fixed set per mount and `index` is read through a ref;
    // re-running this would rebuild the GL context on every selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <div ref={holder} className={cn("relative overflow-hidden", className)}>
      <Image
        src={sources[index] ?? sources[0]}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{ opacity: 0 }}
        className="absolute inset-0 size-full transition-opacity duration-700 [transition-timing-function:var(--ease-out-soft)]"
      />
    </div>
  );
}
