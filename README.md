# Atlas Forge

A dark, cinematic editorial site for a strength facility. Carbon ground, bone
type, and real photography throughout — every asset traced to a licensed
source, and scroll driving a camera over it.

```bash
npm run dev     # http://localhost:3000
npm run build
npm start
```

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Framer Motion ·
GSAP · Lenis, plus a hand-written WebGL2 compositor. **No three.js and no 3D
runtime** — see *The arsenal* and *The compositor* below.

---

## Design

**Dark, industrial, cinematic.** Carbon ground `#0a0a0b`, bone type, one ember
accent at roughly two percent coverage. There is no pure black and no pure
white anywhere.

`paper` and `ink` are **role** tokens, not literal colours: paper is the stock
the site is printed on, ink is what is written on it. Here the stock is carbon
and the ink is bone. Because the metaphor survives inversion, flipping the
theme was a change to token *values* — every `bg-paper` and `text-ink` in the
components kept reading correctly without a rename.

The only places that needed hand-fixing were where `paper` meant "light over a
photograph" rather than "the ground" — the full-bleed captions and the
before/after slider. Those are now `ink`.

**Sentence case at scale.** A headline set in capitals is louder; set in
sentence case at the same size it is simply large. That is the difference
between a campaign and a shout.

**Two easing curves for the entire site** — `--ease-out-soft` and
`--ease-in-out-soft`. Entrance distances are short (about 20px) and durations
are long. Content that travels a long way to arrive reads as an animation;
content that barely moves but takes its time reads as considered.

Type is **Satoshi** for display and **General Sans** for text, both from
Fontshare, with a self-hosted **Plus Jakarta Sans** underneath — Fontshare's
CDN returned 500s repeatedly during development, and a third-party stylesheet
is the only render-blocking dependency on the page.

## Structure

Six routes, not one long scroll. A visitor who wants the price should reach it
in one tap, not eleven screens of scrolling, so each subject owns a page and
the navigation goes to it. Every page closes on the same enquiry block.

```
/              hero film, the index, enquire
/ethos         why the room is built this way
/disciplines   six ways to train
/arsenal       what is on the floor
/coaches       forty-two, all salaried
/membership    three tiers, testimonials
```

```
src/
  lib/
    scroll.ts        mutable scroll store + section registry (no React state)
    pointer.ts       shared pointer state + cursor-mode bus
    data.ts          all content
  hooks/
    useSection.ts    registers a section's measured rect with the scroll store
    useMedia.ts      media queries + GPU tier, via useSyncExternalStore
  components/
    sections/        one file per chapter
    ui/              cursor, magnetic, split text, tilt, buttons, full-bleed
```

`sections/Experience.tsx` (the room gallery) and `sections/Transformations.tsx`
(the before/after record) are written and working but not routed — they were
left out to keep the pages short. Each is one line to re-home if the content is
wanted back.

Scroll and pointer state live in plain mutable singletons outside React, so
scrolling and moving the mouse never trigger a render. Sections register their
measured rect through `useSection`, which is what lets the navigation and the
index rail know which chapter owns the viewport.

## The arsenal

Six pieces, each a real photograph, presented as a catalogue: one plate that
cross-fades with the selection and the specification set as a table beside it.

This replaced a procedurally modelled WebGL turntable. However carefully a
lathe and a generated knurl map are tuned, they are a *simulation* of a
product — a photograph of the product is the product. Removing it also took
`three`, `@react-three/fiber`, `@react-three/drei` and `postprocessing` out of
the dependency tree entirely.

If you ever want 3D back, note what the search actually found: **no CC0 or
otherwise redistributable library of premium gym equipment exists.** Poly Haven
has none across 521 models; the Khronos glTF sample set none across 148.
Sketchfab's are licensed per model. Budget for licensing or commissioning.

## The compositor

Scroll acts as a camera over the photography, through a hand-written WebGL2
layer in `lib/gl.ts` and `components/gl/PhotoCanvas.tsx`.

Three things happen in one fragment pass, which is the reason it is not a stack
of DOM layers: the plate **dollies in** as its section crosses the viewport,
one photograph **dissolves into the next through a noise field** rather than
cross-fading, and **grain and a hair of lateral chromatic aberration** are
applied to the composite — so the grain sits *in* the image rather than on a
div above it.

**Deliberately not three.js.** Everything here is a full-screen quad with a
photograph on it: no meshes, no lights, no scene graph. three.js would add
roughly half a megabyte to carry a scene graph we never build. The entire
custom layer costs about **4 KB** — chunks went from 876 KB to 880 KB.

Two properties worth preserving if you touch it:

- **It renders on demand.** An IntersectionObserver starts the loop only while
  the element is near the viewport, and each frame draws only if something
  actually changed. Idle canvases cost nothing.
- **The real photograph is always in the DOM underneath**, as a plain
  `next/image`. That is what paints first and what LCP measures; the canvas
  fades in over it. No-WebGL, a failed shader compile and `prefers-reduced-
  motion` all simply leave the photograph — there is no error path.

## Film

Four clips live in `public/video`, transcoded from the supplied masters to
H.264 at CRF 27–28 with audio stripped and `+faststart`. Together with their
poster frames the whole set is **4.1 MB**, and none of it is fetched until the
clip is near the viewport.

| File | Used for | Size |
|---|---|---|
| `racks.mp4` | Hero, desktop cut | 1.1 MB |
| `hall-vertical.mp4` | Hero, mobile cut (shot 2160×3840) | 495 KB |
| `bag.mp4` | First full-bleed interval | 573 KB |
| `floor.mp4` | Spare | 712 KB |

Two cuts of the hero rather than one master cropped down: the landscape plate
on desktop, the vertical plate on phones. They also carry **different
exposures** — the vertical clip was shot in a dimmer room, and the grade that
suits the landscape plate leaves it muddy.

**Everything is graded in the shader**, not with CSS filters. The hero footage
arrives with a heavy violet LED wash; pulling saturation to 0.16 turns the room
back into the steel and concrete it actually is. The same controls pull the
Arsenal's product shot — photographed on seamless white — down to a grey-card
studio plate, so it stops reading as a hole punched through a carbon page.
That single mechanism is what makes film and photography look like one roll.

## Sourcing

Every asset traces to a real, licensed source. The working rule and the
resource table live in `PROMPT.md`. In short:

| Need | Resource | Note |
|---|---|---|
| Photography | Unsplash CDN | No keyless search — verify candidate IDs with a HEAD request, then **look at them on a contact sheet** before use |
| CC photography | Openverse API | Keyless, returns `creator` / `license` / `license_url` for attribution |
| Type | Fontshare + `next/font` | See below |

**Fonts have a self-hosted safety net.** Satoshi and General Sans come from
Fontshare's CDN, which returned a 500 for the entire duration of one build in
this project. A third-party stylesheet is the only render-blocking dependency
on the page, and if it fails a design carried almost entirely by its typography
falls back to Helvetica. `next/font` self-hosts Plus Jakarta Sans — the closest
widely-licensed geometric sans to Satoshi — from our own origin, so an outage
degrades the page instead of breaking it. This is verified: the final
screenshots in this repo were taken while Fontshare was down.

## Notes worth keeping

- **`ch` units resolve against the element's own font-size.** A `max-w-[19ch]`
  on a heading whose *children* carry the type scale computes against the
  inherited 16px, which collapses the column to ~150px and breaks every word
  onto its own line. Put the display utility on the heading, or use `rem`.
- **`overflow-x: clip` belongs on `html`, not just `body`.** Clipping the body
  alone leaves the root scrollable by whatever overflows it. `clip` rather than
  `hidden` so the root does not become a scroll container — Lenis keeps the
  window as its scroller and `position: sticky` keeps working.
- **A pinned section's heading has to share one screen** with everything else
  in it. A `display-lg` in the arsenal wrapped to three lines and ate the
  plate; that layout needs `display-md`.
- **Scroll-driven and tap-driven selection must not both write the same
  state.** On mobile the arsenal is a normal block, so the scroll listener
  overrode every tap and left the plate showing a different piece from the
  caption.
- **Never put a closing `clip-path` and its own `whileInView` trigger on the
  same node.** `clip-path` is part of what IntersectionObserver uses to compute
  an element's intersection rect, so an element that starts at
  `inset(100% 0 0 0)` reports `intersectionRatio: 0` while still returning
  `isIntersecting: true`. Any `amount` above zero is therefore never met, the
  reveal waits on itself, and the media never appears at all. `MaskReveal`
  observes an unclipped wrapper and animates the child. This silently hid the
  entire About plate.
- **Never call `WEBGL_lose_context.loseContext()` in a React cleanup.**
  `getContext` returns the *same* object for a given canvas, so forcing the
  loss poisons the element: StrictMode unmounts, cleanup runs, and the
  immediate remount gets the dead context back — where `createShader` returns
  null and every shader "fails to compile" with an empty log.
- **Next 16 rejects any image `q` outside `images.qualities`** (default `[75]`)
  with a 400. Textures fetched through `/_next/image` must match, which also
  makes them share cache entries with the `<img>` already on screen.
- **Scroll-linked reveals use IntersectionObserver, not ScrollTrigger.**
  ScrollTrigger caches each trigger's start when it is created, and these mount
  while the preloader still holds the document at `overflow: hidden` — so every
  start is measured against a page that cannot scroll. See `ui/SplitText.tsx`.
- **Effects that park content out of view must be idempotent.** StrictMode
  mounts, unmounts and remounts every effect in development; anything that
  latches "already played" leaves the type stuck below its mask forever.

- **A flex item will not shrink below its longest word.** In a
  `justify-between` caption row next to a `shrink-0` label, a two-word product
  name at a 163px column runs *under* the label rather than wrapping above it.
  Stack the pair on phones and only put them on one line once there is room.

- **A count-up must never be seeded at zero.** The server renders whatever the
  initial state is, so a price animating from 0 ships HTML that says
  "$0 / month" until hydration. Seed with the real figure and jump the spring
  to zero at the moment it comes into view; every path where the animation
  does not run then shows the truth.

- **`fullPage: true` screenshots lie about scroll-triggered content.** Chrome
  renders beyond the viewport without firing IntersectionObserver, so every
  heading below the fold captures blank. Scroll the page in steps and probe
  computed styles instead of trusting the stitched image.

## Performance

60 fps at 1512×860 and at 390×844, verified against the production build, with
no horizontal overflow at either width and no console errors.

Page length, measured in phone screens at 390×844:

| route | screens |
| --- | --- |
| `/` | 3.7 |
| `/ethos` | 3.5 |
| `/disciplines` | 3.0 |
| `/arsenal` | 3.3 |
| `/coaches` | 2.9 |
| `/membership` | 5.4 |

`/membership` is the outlier because three tiers stack on a phone; that is the
information, not decoration.

- Images run through `next/image` with AVIF/WebP. A phone is served 420px
  plates for the two-up grids — check the served `w=` rather than the `w=` in
  the upstream Unsplash URL, which is a different number and misreads as an
  oversizing bug.
- Vertical rhythm is driven by viewport *width*, not height. `12vh` of padding
  is nothing on a laptop and 100px of dead space on a tall phone, paid twice
  per section.
- Runtime dependencies are `framer-motion`, `gsap`, `lenis` and Next itself.

## Accessibility

`prefers-reduced-motion` disables smooth scroll, the custom cursor and every
entrance animation. The comparison slider is a real `<input type="range">`, the
quote carousel has labelled controls and pauses off-screen, and the index rail
exposes `aria-current`.

---

Frontend only — no backend, auth, payments or CMS. Photography is hotlinked
from Unsplash for the concept; swap the IDs in `lib/data.ts` and `app/page.tsx`
for licensed assets before this goes anywhere real.
