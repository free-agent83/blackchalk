# STATE — blackchalk accessibility loop

The loop's memory across runs. Update it every run. Conventions + commands live in
[SKILL.md](SKILL.md); the machine-readable queue is `a11y-report.json` (gitignored,
regenerate with `npm run a11y`).

**Goal / stop condition:** every component axe-clean in light + dark, fully
keyboard-operable, with a vision-judge-confirmed hand-drawn focus indicator —
and `npm run typecheck` + `npm run build` stay green.

---

## Now
_Component(s) currently being worked. Empty = idle / awaiting a human go-ahead._

- **BC-8 ✅ (2026-07-16) — motion is a consumer-selectable feature (on by default,
  build-time OFF path).** framer-motion was an unconditional top-level import, so any
  blackchalk import dragged the whole ~motion runtime into the consumer bundle.
  - **Mechanism (additive):** components keep importing `"motion/react"` unchanged
    (default `blackchalk` build byte-for-byte the real thing). A second tsup build emits
    **`dist/static/`** (export **`blackchalk/static`**) that aliases `motion/react` →
    `src/_motion/motionStub.tsx` (with `noExternal:[/^motion/]` so the alias resolves and
    the stub, not framer-motion, is bundled). The stub renders `motion.*` as plain
    elements applying the `animate` object as **resting inline style** (transform
    shorthands folded), `AnimatePresence`/`MotionConfig` as passthrough,
    `useReducedMotion`→true — so steady-state geometry (slider fill/thumb, toggle knob,
    accordion height) lands correctly with no animation and the rough.js look is intact.
  - Also added `/* @__PURE__ */` to the 3 `forwardRef` sites (SketchTab, SketchIconRadio,
    SketchDayCell) for general tree-shaking hygiene.
  - **Verified.** Consumer bundle (esbuild, minify, 8 components incl. Modal/Accordion/
    Toggle/Slider/Tabs): motion-**ON** gz **79.1 KB** (framer present) vs motion-**OFF**
    gz **38.8 KB** (framer ABSENT) → **40.2 KB gz smaller (~51%)**; `grep` confirms no
    `motion/react`/`AnimatePresence`/framer internals in `dist/static/index.js`. (Brief
    estimated ~55 KB; motion v12 tree-shakes to ~40 KB gz for this imported surface,
    incl. layout projection via SketchTab's `layoutId` — the full-exclusion mechanism is
    what R2 requires, and framer=false proves it.) Static consumer axe-green light+dark
    (gallery + open modal); **vision-judge PASS** (rough look intact, toggle-on / slider-
    40% / checkbox-checked resting states correct, both themes). Default suite unaffected:
    full `npm run a11y` = **83/83 axe-clean**; typecheck + build green. Docs: new
    `docs/motion.md` + pointer from `docs/embedding.md`.

- **Embeddability work stream (Diamantic brief, started 2026-07-15).** Making
  blackchalk mountable in an open shadow root on third-party pages, per
  `docs/blackchalk-embeddable-brief.md`. Every change additive & default-preserving
  (existing `document.body`/`:root` consumers unchanged). Order: BC-1 → BC-2 → BC-4
  (the diamantic-embed gate; **pause & report when all three green**) → BC-3 → BC-5
  → BC-7 → BC-6.
  - **BC-1 ✅ (2026-07-15)** — optional `container?: Element | null` on
    `SketchDialog`/`SketchModal`/`SketchDrawer` (the only three
    `createPortal(…, document.body)` call sites); new `SketchPortalProvider` context
    sets the target once for a subtree; resolution is `explicit prop ?? provider ??
    document.body`. `src/_portal/`. typecheck + build green; a11y `--only
    SketchModal,SketchDrawer,SketchDialog` → 3/3 axe-clean light+dark (default path
    unchanged). Shadow-root mount assertion is proven by the BC-4 harness.
  - **BC-2 ✅ (2026-07-15)** — `:host`-ready theming. New generated artefact
    `dist/sketch.host.css` (export `blackchalk/styles.host.css`) emits token defaults
    for `:root, :host` and dark for `[data-theme="dark"], :host([data-theme="dark"])`.
    Generated from `sketch.css` by `scripts/gen-host-css.mjs` (selector-only transform,
    gitignored, regenerated in `prebuild`/`prestorybook`/`prebuild-storybook`) so the
    two can't drift; **`dist/sketch.css` stays byte-identical** (5118 B). Recipe in
    `docs/embedding.md`: adopt `sketch.host.css` via `adoptedStyleSheets`, theme the
    host with `applyTheme(theme, hostEl)`; `@font-face` stays document-level (fonts.css,
    documented why). Tested by BC-4.
  - **BC-4 ✅ (2026-07-15)** — shadow-root harness `src/embed/ShadowRoot.stories.tsx`
    (two stories, in the normal sweep — not under `src/_`, so gated like everything
    else). Renders the rough.js halo + a `SketchModal` INSIDE a real open shadow root
    with `sketch.host.css` adopted. Independently verified (puppeteer, light+dark):
    `adoptedSheets=1`, modal `getRootNode() === shadowRoot`, halo `<svg>` drawn inside
    the shadow with 2 rough paths, mount `color` resolves to fg in both themes (no
    `:root` reliance). axe-green light+dark; **vision-judge PASS** (halo visible both
    themes; modals legibly themed). This is the diamantic-embed gate — **BC-1+BC-2+BC-4
    all green.**
  - **BC-3 ✅ (2026-07-15)** — scroll-lock opt-out. `useDialogA11y` takes
    `{ lockScroll = true }`; `SketchModal`/`SketchDrawer` expose `lockScroll?: boolean`
    (default true). Verified (puppeteer): default modal sets
    `document.body.style.overflow="hidden"`; `lockScroll={false}` leaves it untouched
    (empty). New story `SketchModal › NoScrollLock`; axe-green. typecheck+build green.
  - **BC-5 ✅ (2026-07-15)** — `SketchSpinViewer` (`ecommerce/`), a frame-scrub 360
    viewer. Accepts `frames: string[]` or `frameCount + srcFor(i)`; drag (one turn per
    width) / ←→ ±1 frame (wraps) / Home-End ends / optional `autoPlay` (reduced-motion
    aware, yields on first interaction); `SketchImagePlaceholder` fallback while the
    current frame loads; hand-drawn rough frame + JS-mode focus halo. `role="slider"`
    over the frame index (`aria-valuemin/max/now` + `aria-valuetext` "Frame N of M").
    Verified (puppeteer): arrows ±1, Home/End, wrap both ways, valuenow/valuetext
    correct, halo shows on keyboard focus. axe-green light+dark; **vision-judge PASS**
    (frame + distinct focus halo visible both themes, dial rotates). typecheck+build
    green.
  - **BC-7 ✅ (2026-07-15)** — full-bleed `SketchScrollRow` (promoted from DIV-013).
    New `fullBleed?: boolean` (default false): drops the contained fade-to-bg + chevron
    edge masks so content spills raw off BOTH edges (leading + trailing peek) and
    doesn't assume a page bg to fade into. Neither mode forces side padding (verified
    `padding-left/right: 0px` both); viewport-breakout wrapping stays the consumer's
    job. Verified (puppeteer): full-bleed pre-scrolled → 0 fade overlays,
    `spillLeft && spillRight` both true; screenshot shows partial cards cut off at both
    viewport edges. New story `SketchScrollRow › FullBleed`; axe-green; typecheck+build
    green. (Partly addresses the open "Wide/uneven scroll rows" note below — the
    fade-masking half; the wide enclosing-halo half is still an open design call.)
  - **BC-6 ✅ (2026-07-15) — spiked, decided: DO NOT build. No blackchalk change.**
    Checked the diamantic reference spec (read-only: `parity/spec/{feed,divergences,
    reference-recon}.*`, `docs/scope/2026-07-15-design-system-replacement-note.md`):
    - *Live facet counts next to options* — the reference has NO per-option counts; it
      shows a single "Results - N Diamonds" line (+ a mobile "View N results" CTA,
      divergences L224). That's diamantic-rendered text. If per-chip counts were ever
      wanted, `SketchFilterBar`'s existing `label` prop composes them
      (`label: "Round (93)"`) with zero change. → **leave blackchalk alone.**
    - *Histogram-backed range slider* — NO reference basis anywhere. Range facets are
      from/to numerics (`sizes{from,to}`, `dollar_value{from,to}`), which
      `SketchRangeInput` already covers exactly. → **leave blackchalk alone.**
    - *Diamond-shape glyphs* — domain content; belongs in diamantic's `packages/ui`
      per the symmetric rule, NOT blackchalk. (The replacement-note also states
      diamantic wraps blackchalk behind its own neutral-prop `<FilterBar>` etc. and
      "do not leak Blackchalk past packages/ui" — composition is already their model.)
    No components touched; honors "don't build speculatively."

  **Embeddability stream COMPLETE** — BC-1…BC-7 all resolved (BC-6 = no-build). Final
  full `npm run a11y` = **83/83 axe-clean** (81 original + ShadowRoot harness +
  SketchSpinViewer); typecheck + build green throughout. The diamantic-embed gate
  (BC-1+BC-2+BC-4) was reported to the human mid-run. Publishing the next version stays
  the human's call (never auto-published).

- **Idle — full library is GREEN.** `npm run a11y`: 83/83 components, 0 axe
  violations, light + dark; typecheck + storybook build clean. All 12 original
  failures fixed and committed.
- **Regression guard is now event-based (not a cron):** a `prepublishOnly` script
  runs `npm run typecheck && npm run a11y:gate` automatically on `npm publish` and
  **aborts the publish (exit 1) if ANY component has a violation**. It runs before
  publish and can block it — it never publishes. Verified both paths (blocks on a
  violation, passes when clean). The gate does not itself ship anything.

## Queue snapshot
_From `npm run a11y` on 2026-07-15 — 83 components, **83 pass / 0 fail**, 0 axe
violations (light + dark). The queue is EMPTY. Authoritative copy: `a11y-report.json`._

Nothing failing. New failures will reappear here on the next `npm run a11y`.

## Tried
_Approaches that FAILED — especially focus-visible attempts — so we don't repeat
them. Format: component → what was tried → why it failed._

- _(none yet)_

## Waiting on me
_Design calls / aesthetic trade-offs that need a human decision before a fix can
land. The loop escalates here instead of guessing._

- _(resolved 2026-06-30: SketchTabBar contrast → darkened shared `--sketch-muted`
  to 0.55 + removed the local inactive-tab opacity over-fade; SketchTab role →
  wrapped the demo in a `role="tablist"`. Both committed, axe-green.)_
- _(resolved 2026-06-30: SketchScrollRow "dead band" — investigated with DOM
  measurement and found the halo was NOT buggy. It correctly hugs the scroll
  region; the band was a STORY artifact — the demo's two-digit cards ("Card 10/11/
  12") wrapped to two lines (118px) while single-digit cards were 83px, so the
  region (and halo) sized to the tallest card and overhung the visible short ones.
  Fixed the story (uniform single-line cards via `whiteSpace:nowrap`); halo now
  hugs at 89px region. Component left UNCHANGED.)_
- **Wide/uneven scroll rows (non-blocking, open)** — a genuinely full-bleed or
  uneven-height scroll row still gets a wide/tall enclosing halo (the region's true
  size). Now that it hugs tightly it reads as a thin focus outline, but a localized
  leading-edge cue would be more robust for carousels. Design call if it comes up.

## Done
_Components confirmed axe-clean (light + dark) + keyboard-operable + focus-judged,
committed locally. Newest first._

- **2026-06-30 — design-call batch (2):** SketchTabBar (`color-contrast`) — darkened
  the shared `--sketch-muted` token (light 0.4→0.55, dark 0.45→0.55) to meet WCAG AA
  4.5:1, and removed SketchTabBar's local `opacity: 0.75` on inactive tabs that was
  stacking under-AA on top of muted. SketchTab (`aria-required-parent`) — wrapped the
  stories in `role="tablist"` + roving `tabIndex` (story-only; component unchanged).
  Full re-scan after the global token change → **81/81 axe-clean light+dark**;
  typecheck green; TabBar active/inactive hierarchy visually confirmed intact.
- **2026-06-30 — structural/keyboard batch (4):** SketchDropdown (nested-interactive
  → outer `div[role=button]` is the single control, inner trigger content wrapped
  `inert`, named via `aria-label`), SketchDatePicker (grid→row→gridcell/columnheader,
  dropped `aria-hidden` on headers), SketchScrollRow (scroll container now
  `role="group"` + `tabIndex=0` + arrow-key scroll + CSS-mode focus halo),
  SketchAlert (dismiss → real `<button aria-label="Dismiss">` with focus halo).
  Independently re-scanned → 4/4 axe-clean light+dark; typecheck green; **vision-
  judge confirmed the focus halo on all 4 screenshots (light+dark)**. Took 2 maker
  passes (Dropdown name + DatePicker header roles needed a second iteration).
- **2026-06-30 — accessible-name batch (6):** SketchInput, SketchTextarea,
  SketchSelect, SketchSlider, SketchCheckbox, SketchToast. Added `aria-label`/
  `aria-labelledby` (Input/Textarea fall back to `placeholder`; Checkbox gains a
  `label` prop; Toast dismiss → `aria-label="Dismiss"`); stories now pass real
  names. Independently re-scanned → 6/6 axe-clean light+dark; typecheck green.
  Focus visuals unchanged (name-only), so no vision-judge needed.

---

### Loop mechanics (quick reference)
1. **Discover** `npm run a11y` → `a11y-report.json.queue` (cheap, no agents).
2. **Assign** a maker agent per failing component (fix source; reuse `src/_focus/`).
3. **Verify** re-run `node scripts/a11y/discover.mjs --only <Comp>` (independent,
   deterministic) + a vision-judge agent on a focused-state screenshot.
4. **Persist** commit locally per green component; update this file.
5. **Decide** next worst component; escalate after N failed tries → "Waiting on me".

Budget: ≤5 components/run; only spawn agents for `fail` components.
Hard rule: **never publish/deploy** — commit locally and stop.

**Guard (event-based trigger):** `npm publish` → `prepublishOnly`
(`typecheck && a11y:gate`, exit 1 on any violation) → `prepack` (`npm run build`,
rebuilds `dist/` from current src so the tarball is never stale) → pack → publish.
This is the loop's heartbeat in guard mode — it fires on the ship event, not a clock.
