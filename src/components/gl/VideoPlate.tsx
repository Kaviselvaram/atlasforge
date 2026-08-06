"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  createQuadRenderer,
  createVideoTexture,
  uploadVideoFrame,
  type QuadRenderer,
} from "@/lib/gl";
import { cn, damp } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useMedia";

/**
 * Footage rendered through the same grade as the photographs.
 *
 * The point of pushing video through WebGL rather than styling a `<video>` is
 * consistency: the film gets the identical grain, vignette, lateral
 * aberration and scroll-driven dolly that every still on the site gets, so a
 * moving plate and a static plate read as the same material. A `<video>` with
 * CSS filters on top would not — the grain would sit on the glass instead of
 * in the emulsion.
 *
 * The poster is a real `next/image` underneath. It paints first, it is what
 * LCP measures, and it is the whole experience when the visitor prefers
 * reduced motion or WebGL is unavailable — at which point the video is never
 * even fetched.
 */

const FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTex;
uniform float uTexAspect;
uniform float uBoxAspect;
uniform float uZoom;
uniform vec2  uPan;
uniform float uGrain;
uniform float uAberration;
uniform float uVignette;
uniform float uFade;      // 0 until the first real frame has arrived
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform float uSeed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 cover(vec2 uv, float texAspect, float boxAspect, float zoom, vec2 pan) {
  vec2 s = boxAspect > texAspect
    ? vec2(1.0, texAspect / boxAspect)
    : vec2(boxAspect / texAspect, 1.0);
  return (uv - 0.5) * s / zoom + 0.5 + pan;
}

vec3 sampleShifted(sampler2D tex, vec2 uv, float amount) {
  vec2 dir = uv - 0.5;
  vec3 c;
  c.r = texture(tex, uv + dir * amount).r;
  c.g = texture(tex, uv).g;
  c.b = texture(tex, uv - dir * amount).b;
  return c;
}

void main() {
  vec2 uv = cover(vUv, uTexAspect, uBoxAspect, uZoom, uPan);
  vec3 col = sampleShifted(uTex, uv, uAberration);

  /**
   * The grade. Stock footage arrives with whatever the room's lighting was —
   * in this case a heavy violet LED wash that fights a carbon-and-bone
   * palette. Pulling saturation down turns it into the steel and concrete it
   * actually is, and the site reads as one film rather than a page with a
   * video on it. Exposure and contrast then place it in the same key as the
   * photography.
   */
  col *= uExposure;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col = clamp(col, 0.0, 1.0);

  // Seats the plate into the dark ground rather than leaving it floating.
  vec2 d = (vUv - 0.5) * vec2(1.0, 0.92);
  float vig = 1.0 - smoothstep(0.28, 0.78, dot(d, d) * 2.0) * uVignette;
  col *= vig;

  col += (hash(vUv * 900.0 + uSeed) - 0.5) * uGrain;
  outColor = vec4(col, uFade);
}`;

const UNIFORMS = [
  "uTex",
  "uTexAspect",
  "uBoxAspect",
  "uZoom",
  "uPan",
  "uGrain",
  "uAberration",
  "uVignette",
  "uFade",
  "uExposure",
  "uContrast",
  "uSaturation",
  "uSeed",
];

export default function VideoPlate({
  src,
  poster,
  alt = "",
  className,
  /** How far the plate pushes in across its travel through the viewport. */
  push = 0.1,
  grain = 0.03,
  aberration = 0.0006,
  vignette = 0.34,
  exposure = 1,
  contrast = 1,
  saturation = 1,
  sizes = "100vw",
  priority = false,
}: {
  src: string;
  poster: string;
  alt?: string;
  className?: string;
  push?: number;
  grain?: number;
  aberration?: number;
  vignette?: number;
  /** Grade. Applied in the shader so film and stills share one key. */
  exposure?: number;
  contrast?: number;
  saturation?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = holder.current;
    const video = videoRef.current;
    if (!canvas || !box || !video || reduced) return;

    const r: QuadRenderer | null = createQuadRenderer(canvas, FRAG, UNIFORMS);
    if (!r) return; // no WebGL2 — the poster is the plate

    const { gl, u } = r;
    gl.useProgram(r.program);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1f(u.uGrain, grain);
    gl.uniform1f(u.uAberration, aberration);
    gl.uniform1f(u.uVignette, vignette);
    gl.uniform1f(u.uExposure, exposure);
    gl.uniform1f(u.uContrast, contrast);
    gl.uniform1f(u.uSaturation, saturation);
    gl.uniform1f(u.uSeed, Math.random() * 10);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const tex = createVideoTexture(gl);

    let disposed = false;
    let visible = false;
    let raf = 0;
    let prev = performance.now();
    let zoom = 1;
    let panY = 0;
    let fade = 0;
    let started = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const travel = ((vh - rect.top) / (vh + rect.height)) * 2 - 1;

      zoom = damp(zoom, 1 + push * (1 - Math.abs(travel) * 0.55), 0.08, dt);
      panY = damp(panY, travel * push * 0.16, 0.08, dt);

      // Only draw once the decoder has produced a frame with real dimensions.
      const ready = video.readyState >= 2 && video.videoWidth > 0;
      if (ready) {
        uploadVideoFrame(gl, tex, video);
        // Cross-fades up over the poster so the swap is never a hard cut.
        fade = damp(fade, 1, 0.06, dt);

        r.resize(Math.min(window.devicePixelRatio || 1, 2));
        gl.useProgram(r.program);
        r.texture(0, tex);
        gl.uniform1f(u.uTexAspect, video.videoWidth / video.videoHeight);
        gl.uniform1f(u.uBoxAspect, rect.width / Math.max(1, rect.height));
        gl.uniform1f(u.uZoom, zoom);
        gl.uniform2f(u.uPan, 0, panY);
        gl.uniform1f(u.uFade, fade);
        r.draw();
      }

      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (!started) {
            started = true;
            // `preload="none"` until we know it will be seen.
            video.load();
          }
          void video.play().catch(() => {
            /* autoplay refused — the poster stays, which is fine */
          });
          if (!raf) {
            prev = performance.now();
            raf = requestAnimationFrame(frame);
          }
        } else {
          video.pause();
          if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        }
      },
      { rootMargin: "15% 0px 15% 0px" },
    );
    io.observe(box);

    return () => {
      disposed = true;
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      video.pause();
      gl.deleteTexture(tex);
      r.destroy();
    };
  }, [reduced, push, grain, aberration, vignette, exposure, contrast, saturation]);

  return (
    <div ref={holder} className={cn("relative overflow-hidden", className)}>
      <Image
        src={poster}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        className="pointer-events-none absolute size-px opacity-0"
      >
        <source src={src} type="video/mp4" />
      </video>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 size-full"
      />
    </div>
  );
}
