# SKILL — blackchalk accessibility loop

Conventions + commands the a11y loop reloads each run, so makers/checkers don't
rediscover them. Pair with [STATE.md](STATE.md) (the loop's running memory).

## What blackchalk is (for a11y purposes)

Hand-drawn, **monochrome** React components (all `Sketch*`), drawn with rough.js.
~80 components under `src/{primitives,composed,feedback,layout,charts,ecommerce,patterns}`.
The catalogue is **Storybook 8**; every component has a `*.stories.tsx`. Dark theme
is `data-theme="dark"` on an ancestor — in Storybook it's the `theme` toolbar global
(`&globals=theme:dark` on the iframe URL). Published package ships only `dist/`.

## Commands

| Task | Command |
| --- | --- |
| Catalogue (interactive) | `npm run storybook` (port 6006) |
| Build catalogue (static) | `npm run build-storybook` → `storybook-static/` |
| **a11y discovery scan** | `npm run a11y` (rebuilds storybook, then scans) |
| a11y scan, reuse build | `npm run a11y:fast` |
| a11y scan one component | `node scripts/a11y/discover.mjs --only SketchModal` |
| Typecheck (regression gate) | `npm run typecheck` |
| Build the library (regression gate) | `npm run build` (tsup) |

There is **no unit-test runner** (no jest/vitest/playwright). "No regression" =
`npm run typecheck` + `npm run build` both pass, and the a11y scan stays green.

## The harness (`scripts/a11y/discover.mjs`)

Cheap discovery stage. Enumerates real stories from `storybook-static/index.json`
(skips `./src/_*` dev harnesses), renders each in **light + dark** via puppeteer-core
+ system Chrome, runs **axe-core** scoped to `#storybook-root`, and does a
keyboard-reachability sweep. Writes `a11y-report.json` (gitignored): a per-component
`queue` (worst-first) + full results. Spawns no agents, edits no source.

- A component is axe-GREEN when `violationCount === 0` in both themes.
- `orphanRoles` flags a widget-role element (`role="button"`, `tab`, etc.) that is
  NOT keyboard-focusable — a keyboard-reachability red flag for the checker.
- `region` / `page-has-heading-one` axe rules are **disabled**: those are page-
  composition concerns (the consuming app's job), not component-level.

## Focus-visible: the house pattern (already designed — REUSE, don't reinvent)

blackchalk forbids ring-/shadow-/blur/outline-as-decoration. The on-brand keyboard
focus indicator is a **rough.js hand-drawn halo**, in `src/_focus/`:

- **`SketchFocusHalo`** — draws a rough rectangle/circle (`shape`), `colors.fg` +
  `strokes.surface`, `overhang` px outside the element. Parent must be
  `position: relative` and not clip overflow.
- **Two ways to drive visibility:**
  1. **JS mode** (custom `tabindex` widgets — slider, radio, toggle): pass
     `visible={keyboardFocus}` from **`useKeyboardFocus()`**. It tracks input
     modality so the halo shows on keyboard focus only — deliberately NOT
     `:focus-visible`, which misfires for a mouse click on a `tabindex` div.
     Wire `{...focusBind}` to the focusable element and `onKeyDown={revealFocus}`.
  2. **CSS mode** (native/link-like controls): omit `visible`; wrap the focusable
     in `.sketch-kb-focus`. `sketch.css` reveals the halo via `:focus-visible`
     (and `:has(:focus-visible)` for wrapped native `<input>`/`<textarea>`).
- **Overlays** (dialog, modal, drawer) run on a Radix Dialog through
  `src/_behaviour/SketchDialogLayer.tsx`: scroll-lock, focus moves into the panel,
  **Tab/Shift+Tab trapped**, **Escape closes**, **focus restored** on close. Name the panel
  with a `SketchModalTitle` (or `aria-label`), describe it with `SketchModalDescription`.
  Menus and tooltips run on Radix too (`SketchDropdownMenu`, `SketchTooltip`).

axe verifies focus is programmatically SET; only the **vision-judge** verifies it's
SEEN. Never use a CSS ring/shadow/outline as the visible cue.

## Per-widget a11y conventions (match existing code)

| Widget | Role / semantics | Keys |
| --- | --- | --- |
| Button | real `<button>` (+ `aria-label` if icon-only, `aria-current`) | Enter/Space native |
| Checkbox / Toggle | `role="checkbox"`/`switch`, `aria-checked`, `tabIndex=0` | Space toggles |
| Radio group | container `role="radiogroup"` + `aria-label`; options `role="radio"` | Arrows move + select, roving `tabIndex` |
| Tabs / TabBar | `role="tablist"`+`aria-label`; tab `role="tab"`, `aria-selected`, `aria-controls`, **roving `tabIndex` (0 active / -1 rest)**; panel `role="tabpanel"`, `aria-labelledby`, `tabIndex=0` | Arrow Left/Right wraps |
| Select / Dropdown / Combobox | `role="combobox"`/`listbox`+`option`, `aria-expanded`, `aria-activedescendant` | Enter/Space open, Arrows navigate, Esc close |
| Slider / RangeInput | `role="slider"`, `aria-valuemin/max/now`, `tabIndex=0` | Arrows ± step, Home/End |
| Modal / Drawer / Dialog | `role="dialog"` + `aria-modal`, labelled by title (Radix Dialog) | Tab trapped, Esc closes |
| Tooltip | `role="tooltip"`, trigger `aria-describedby` | Esc dismiss; focus + hover both reveal |
| Accordion | header `<button>` + `aria-expanded`+`aria-controls`; collapsed panel `inert` | Enter/Space toggle |
| Pagination / Stepper | `aria-current` on active page/step | links/buttons native |
| Links / ListItem / Sidebar / Breadcrumb / NavBar | real `<a>`/`<button>` firing onClick | native |

**Display-only & correctly inert** (axe-only, no keyboard): charts, Badge, Avatar,
Card, Progress, Spinner, Alert, EmptyState, Skeleton, MetricTile, OrderStatus,
cart/price/product pieces, Divider, Paper, Shape, layouts/patterns. See
[docs/audit/interactivity.md](../audit/interactivity.md) for the controlled-vs-
uncontrolled rule and the full interactive/inert taxonomy.

## Loop discipline

- **Independent verification:** the maker that fixes a component must NEVER grade
  its own fix. Re-run `discover.mjs` (deterministic) as the checker; spawn a
  separate vision-judge for focus visibility.
- **Budget:** discovery is cheap and runs over everything. Spawn maker/judge agents
  ONLY for components the report marks `fail`. Cap components per run (default 5).
- **Persist:** commit locally per green component; update STATE.md every run.
- **Escalate** to the human when a fix can't be found in N tries, or forces an
  aesthetic trade-off (log it under STATE.md → "Waiting on me").
- **Never publish/deploy.** The loop commits locally and STOPS. `npm publish` /
  `npm version` / any release are the human's, by hand.
