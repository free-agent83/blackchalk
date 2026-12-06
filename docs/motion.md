# Motion is optional — `blackchalk` vs `blackchalk/static`

blackchalk animates with [`motion`](https://motion.dev) (framer-motion) — enter/exit
on overlays, spring-driven sliders and toggles, tab and accordion transitions. Motion
is **on by default** and nothing about the default entry changes.

Some consumers can't afford it. `motion` is ~55 KB gzipped, and because the default
build imports it at the top level, importing *any* blackchalk component pulls the whole
`motion` runtime into the consumer's bundle. For a shadow-DOM embed on a tight byte
budget that's the entire weight problem.

So motion is a **consumer-selectable feature**: pick the entry point that matches what
you want.

| You want | Import from | Bundle |
|---|---|---|
| Motion (default) | `blackchalk` | includes `motion` (~55 KB gz) |
| No motion | `blackchalk/static` | **no `motion` at all** |

```ts
import { SketchModal, SketchAccordion } from "blackchalk";          // animated
// …or…
import { SketchModal, SketchAccordion } from "blackchalk/static";   // static, no motion
```

Both entries export the **same component API** — same props, same names, same types.
Only the animation differs, so switching is a one-line import change.

## What "static" means

`blackchalk/static` is the same source with `motion/react` swapped, at **build time**,
for a tiny stand-in (so it is a genuine bundle exclusion, not a runtime flag — dead code
that's merely disabled would still ship). In the static build:

- Every component renders its **final resting state** with **no animation**. A slider
  sits at its value, a toggle knob at its position, an open accordion panel at full
  height, an open modal fully visible — just without the tween.
- `AnimatePresence` renders its children directly (no enter/exit choreography).
- **The hand-drawn rough.js look is fully intact.** Static removes *animation*, not the
  sketch rendering — borders, fills, the focus halo, and every `Sketch*` visual are
  identical to the default build.

## Which components are affected

Only the animated ones change behaviour (they render statically): overlays
(`SketchModal`, `SketchDrawer`, `SketchDialog`), `SketchSlider`, `SketchRangeSlider`,
`SketchToggle`, `SketchCheckbox`, `SketchTabs`/`SketchTab`, `SketchAccordion`,
`SketchSelect`, `SketchCombobox`, `SketchDropdown`, `SketchTooltip`, `SketchSkeleton`.
Everything else is byte-identical between the two entries.

## Styles are shared

Both entries use the same CSS — `blackchalk/styles.css` (or `blackchalk/styles.host.css`
for a shadow root) and `blackchalk/fonts.css`. There is no separate stylesheet for the
static build.

## If you'd rather not change imports

You can keep importing from `blackchalk` and instead alias `motion/react` to a stub in
your own bundler (esbuild `alias`, Vite `resolve.alias`, Rollup `@rollup/plugin-alias`,
webpack `resolve.alias`) — the effect is identical. Shipping `blackchalk/static` is just
the first-class, no-config version of that.

## Reduced motion

In the default (motion-on) build, honour the user's OS setting yourself where it
matters — e.g. wrap a subtree in motion's `MotionConfig reducedMotion="user"`, or gate
your own `autoPlay`-style props on `prefers-reduced-motion` (as a spin-through viewer would). `blackchalk/static` is the strongest form of reduced motion: there is no motion
to reduce.
