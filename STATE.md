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

- **Batch 2 (structural/keyboard):** SketchDropdown, SketchDatePicker,
  SketchScrollRow, SketchAlert — about to run maker→checker→vision-judge.
- Deferred pending design calls: SketchTabBar, SketchTab (see "Waiting on me").

## Queue snapshot
_From `npm run a11y` on 2026-06-30 — 81 components, **69 pass / 12 fail**, 52 axe
violations (light + dark). Worst-first. Authoritative copy: `a11y-report.json`._

| Component | axe | worst | rule(s) | note |
| --- | --- | --- | --- | --- |
| SketchTab | 10 | critical | `aria-required-parent` | DEFERRED (design call) — `role="tab"` outside a `tablist`. |
| SketchTabBar | 6 | serious | `color-contrast` | DEFERRED (design call) — monochrome contrast. |
| SketchDatePicker | 2 | critical | `aria-required-children` | grid/listbox missing required child roles |
| SketchDropdown | 2 | serious | `nested-interactive` | focusable nested inside focusable |
| SketchScrollRow | 2 | serious | `scrollable-region-focusable` | scroll container not keyboard-reachable |
| SketchAlert | 0 | — | _(keyboard)_ | "Error Dismissible" dismiss control has a role but is not keyboard-focusable |

Remaining: 4 actionable (Dropdown, DatePicker, ScrollRow, Alert) + 2 deferred design
calls (TabBar, Tab).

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

## Done
_Components confirmed axe-clean (light + dark) + keyboard-operable + focus-judged,
committed locally. Newest first._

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
