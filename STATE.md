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

- **Idle.** All 10 actionable components fixed + verified + committed. Only the 2
  deferred design-call components remain: **SketchTabBar** (contrast) and
  **SketchTab** (role-in-isolation) — both need a human decision (see "Waiting on me").

## Queue snapshot
_From `npm run a11y` on 2026-06-30 — 81 components, **69 pass / 12 fail**, 52 axe
violations (light + dark). Worst-first. Authoritative copy: `a11y-report.json`._

| Component | axe | worst | rule(s) | note |
| --- | --- | --- | --- | --- |
| SketchTab | 10 | critical | `aria-required-parent` | DEFERRED (design call) — `role="tab"` outside a `tablist`. |
| SketchTabBar | 6 | serious | `color-contrast` | DEFERRED (design call) — monochrome contrast. |

Remaining: **2 deferred design calls only** (TabBar, Tab). The other 10 are Done.

## Tried
_Approaches that FAILED — especially focus-visible attempts — so we don't repeat
them. Format: component → what was tried → why it failed._

- _(none yet)_

## Waiting on me
_Design calls / aesthetic trade-offs that need a human decision before a fix can
land. The loop escalates here instead of guessing._

- **SketchTabBar `color-contrast`** — fixing may require nudging a monochrome token
  (e.g. muted text opacity) which is an aesthetic call. Confirm before changing tokens.
- **SketchTab `aria-required-parent`** — is standalone `SketchTab` meant to carry
  `role="tab"` at all, or only inside `SketchTabs`? Affects whether this is a
  component fix or a story fix.
- **SketchScrollRow focus halo (non-blocking)** — PASSES axe + keyboard + vision-
  judge, committed. But the vision-judge + maker both note the full-row hand-drawn
  halo encloses dead space and will read as "selected region" (not "focused") if
  the row gets very wide. Optional refinement: tighten the halo to hug the card-
  strip height, and/or add a localized leading-edge cue for wide rows. Your call.

## Done
_Components confirmed axe-clean (light + dark) + keyboard-operable + focus-judged,
committed locally. Newest first._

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
