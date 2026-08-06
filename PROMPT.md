# Implementation prompt — "Only real things"

Use this as the working brief for the next pass on Atlas Forge. It is written
to be handed to an engineer or an agent verbatim.

---

## The rule

**Every asset on this site must be a real, sourced, licensed artefact.**

If something cannot be sourced from a real resource, it does not ship — it is
removed, not simulated. Nothing is procedurally faked to look like a
photograph, a material, or a product.

This single rule decides every question below.

---

## What must go

1. **All remaining CG.** The equipment turntable in the Arsenal section is
   procedurally modelled from lathes and rounded solids with generated PBR
   maps. However well-tuned, it is a simulation of a product. Replace it with
   real product and in-situ photography.
2. **The WebGL stack.** With the turntable gone, `three`, `@react-three/fiber`,
   `@react-three/drei` and `postprocessing` have no consumer. Uninstall them.
   Delete `src/components/three/` and `public/hdr/`.
3. **Generated textures.** `three/textures.ts` synthesises knurling, brushed
   steel and cast iron. It goes with the rest.

## What must be sourced, and from where

Only these resources. Each is genuinely open, keyless or key-free for this
use, and carries a licence that permits redistribution.

| Need | Resource | Licence | How to query |
|---|---|---|---|
| Photography | Unsplash CDN (`images.unsplash.com`) | Unsplash Licence | No public search without a key — verify candidate IDs with an HTTP HEAD and eyeball them on a contact sheet before use |
| CC photography w/ attribution | Openverse API (`api.openverse.org/v1/images`) | CC-BY / CC0 etc. | Keyless. Returns `creator`, `license`, `license_url` — render attribution if used |
| HDRI / 3D (if ever needed) | Poly Haven API (`api.polyhaven.com`) | CC0 | Keyless. **Note: no gym equipment exists across its 521 models** |
| Type | Fontshare (`api.fontshare.com`) | Free for commercial use | Satoshi, General Sans |

**Do not** invent image IDs and hope. **Do not** use a source that needs an
account, a paid licence, or terms someone has to accept on the user's behalf.

## Verification is part of the task, not a follow-up

For every image sourced:

1. Confirm it returns HTTP 200 from the CDN.
2. Download a thumbnail and **look at it** on a contact sheet. Crops are wrong,
   subjects are wrong, and colour casts fight the palette far more often than
   the filename suggests. Two of the images in the last pass had to be swapped
   for exactly this reason.
3. Check it works at the aspect ratio the layout actually uses.

## The Arsenal, rebuilt

Six pieces, each with a real photograph:

| Piece | Coverage needed |
|---|---|
| Dumbbell | product shot, isolated on white |
| Barbell | in use, loaded |
| Plate | close, showing the bumper edge |
| Kettlebell | in use |
| Rack | in situ, full height |
| Bench | in situ |

Present it as a **catalogue**, not a viewer: a large plate that changes with
the selection, the specification set as a table beside it, hairline rules
between rows. Keep the existing pinned-scroll behaviour on desktop and the
tap-to-select behaviour on mobile — and keep them independent, or the scroll
listener overrides the tap and the caption disagrees with the plate.

## What stays honest

The gym is fictional and the site says so in the footer. Keep that line.

Do **not** make the fiction more convincing by attaching real brand names,
real people, or real reviews to it. "Only real things" means real *assets* —
photographs, fonts, licences — not fabricated claims dressed as real records.

## Constraints that do not move

- Warm paper `#f7f5f2`, rich black type, one clay accent at ~2% coverage.
- Sentence case at scale. Two easing curves site-wide. Short travel, long
  duration.
- `prefers-reduced-motion` disables smooth scroll, the custom cursor and every
  entrance animation.

## Acceptance criteria

- [ ] No `three*`, `@react-three/*` or `postprocessing` in `package.json`
- [ ] No procedurally generated visual asset anywhere in `src/`
- [ ] Every image traced to a real, verified, licensed source
- [ ] 60 fps at 1512×860 **and** 390×844, measured against `next build`
- [ ] No horizontal overflow at either width
- [ ] Zero console errors
- [ ] `tsc --noEmit` and `eslint` clean
- [ ] JS payload measurably smaller than before — report the number
