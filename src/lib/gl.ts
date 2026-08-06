/**
 * A minimal WebGL2 layer for photographic compositing.
 *
 * Deliberately not three.js. Everything this site renders is a full-screen
 * quad with a photograph on it — no meshes, no lights, no scene graph — and
 * three.js would add roughly half a megabyte to carry a scene graph we never
 * build. This is a few hundred lines, ships in the main bundle, and leaves the
 * mobile frame budget intact.
 */

const QUAD_VERT = /* glsl */ `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export type Uniforms = Record<string, WebGLUniformLocation | null>;

export type QuadRenderer = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  u: Uniforms;
  /** Sizes the drawing buffer to the element box. Returns true if it changed. */
  resize(dpr: number): boolean;
  draw(): void;
  texture(index: number, tex: WebGLTexture | null): void;
  destroy(): void;
};

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`shader compile failed: ${log}`);
  }
  return sh;
}

/**
 * Builds a full-screen-quad program from a fragment shader.
 * `uniformNames` are looked up once; missing ones resolve to null and are
 * simply skipped when set, so a shader can drop a uniform without breaking.
 */
export function createQuadRenderer(
  canvas: HTMLCanvasElement,
  fragSource: string,
  uniformNames: string[],
): QuadRenderer | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
    // The compositor never needs to read back, and preserving the buffer
    // forces an extra copy every frame on tiled mobile GPUs.
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  let program: WebGLProgram;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, QUAD_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragSource);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`link failed: ${gl.getProgramInfoLog(program)}`);
    }
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error(err);
    return null;
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  gl.useProgram(program);
  const u: Uniforms = {};
  for (const name of uniformNames) u[name] = gl.getUniformLocation(program, name);

  let w = 0;
  let h = 0;

  return {
    gl,
    program,
    u,
    resize(dpr) {
      const rect = canvas.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width * dpr));
      const nh = Math.max(1, Math.round(rect.height * dpr));
      if (nw === w && nh === h) return false;
      w = nw;
      h = nh;
      canvas.width = nw;
      canvas.height = nh;
      gl.viewport(0, 0, nw, nh);
      return true;
    },
    texture(index, tex) {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    },
    draw() {
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      /**
       * Deliberately no `WEBGL_lose_context.loseContext()`.
       *
       * `getContext` returns the *same* context object for a given canvas, so
       * forcing the loss here poisons the element: StrictMode unmounts, this
       * runs, and the immediate remount gets the dead context back — where
       * `createShader` returns null and every shader "fails to compile" with
       * an empty log. The context is released when the canvas is collected.
       */
    },
  };
}

/** Uploads an already-decoded image. Clamped and mipmapped for clean minification. */
export function createTexture(
  gl: WebGL2RenderingContext,
  image: TexImageSource,
) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

/**
 * A texture that is re-uploaded every frame from a `<video>`.
 *
 * No mipmaps and CLAMP_TO_EDGE on purpose: video dimensions are almost never
 * powers of two, and regenerating a mip chain sixty times a second would cost
 * more than the draw it feeds.
 */
export function createVideoTexture(gl: WebGL2RenderingContext) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

/** Pushes the current video frame into an existing texture. */
export function uploadVideoFrame(
  gl: WebGL2RenderingContext,
  tex: WebGLTexture,
  video: HTMLVideoElement,
) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
}

/**
 * Routes through Next's optimizer so textures arrive same-origin, in AVIF or
 * WebP, at the size actually needed — and share the cache with the `<img>`
 * the browser may already have painted.
 */
export function optimizedSrc(remote: string, width: number, quality = 75) {
  // Next 16 rejects any `q` outside `images.qualities` with a 400, and the
  // default list is [75]. Matching it also means these textures share cache
  // entries with the `<img>` the browser already painted.
  return `/_next/image?url=${encodeURIComponent(remote)}&w=${width}&q=${quality}`;
}

const cache = new Map<string, Promise<HTMLImageElement>>();

/** Decodes off the main thread where supported, so upload never janks. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = cache.get(src);
  if (hit) return hit;

  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (img.decode) {
        img.decode().then(() => resolve(img), () => resolve(img));
      } else resolve(img);
    };
    img.onerror = () => reject(new Error(`image failed: ${src}`));
    img.src = src;
  });

  cache.set(src, p);
  return p;
}

/** Nearest Next.js device size, so we hit the optimizer cache rather than miss it. */
const SIZES = [420, 640, 828, 1080, 1280, 1600, 1920, 2560];
export function pickWidth(cssWidth: number, dpr: number) {
  const need = cssWidth * Math.min(dpr, 2);
  return SIZES.find((s) => s >= need) ?? SIZES[SIZES.length - 1];
}
