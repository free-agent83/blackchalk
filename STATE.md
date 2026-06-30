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

- Harness built and first discovery scan run. **No component fixes started yet** —
  awaiting human go-ahead on whether to begin the maker→checker→vision-judge loop
  and in what order. See the queue snapshot below + `a11y-report.json`.

## Queue snapshot
_From `npm run a11y` on 2026-06-30 — 81 components, **69 pass / 12 fail**, 52 axe
violations (light + dark). Worst-first. Authoritative copy: `a11y-report.json`._

| Component | axe | worst | rule(s) | note |
| --- | --- | --- | --- | --- |
| SketchTab | 10 | critical | `aria-required-parent` | + keyboard-unreachable. Likely partly a **story-isolation artifact** — a `role="tab"` rendered outside a `tablist`. Decide: wrap the story in a tablist, or rethink standalone `SketchTab`'s role. |
| SketchCheckbox | 8 | serious | `aria-toggle-field-name` | checkbox has no accessible name |
| SketchTabBar | 6 | serious | `color-contrast` | monochrome text/contrast fails — may force a token/design call |
| SketchSelect | 6 | serious | `aria-input-field-name` | combobox/select missing accessible name |
| SketchSlider | 6 | serious | `aria-input-field-name` | slider missing accessible name |
| SketchInput | 4 | critical | `label` | input not associated with a label |
| SketchTextarea | 4 | critical | `label` | textarea not associated with a label |
| SketchDatePicker | 2 | critical | `aria-required-children` | grid/listbox missing required child roles |
| SketchDropdown | 2 | serious | `nested-interactive` | focusable nested inside focusable |
| SketchScrollRow | 2 | serious | `scrollable-region-focusable` | scroll container not keyboard-reachable |
| SketchToast | 2 | critical | `button-name` | dismiss button has no accessible name |
| SketchAlert | 0 | — | _(keyboard)_ | **real:** "Error Dismissible" dismiss control has a role but is not keyboard-focusable |

Most are **accessible-name / label** gaps — mechanical, low-risk fixes. Two need a
likely design/judgement call: **SketchTabBar** (monochrome contrast) and **SketchTab**
(role-in-isolation). The 4 inputs/labels are the highest-value quick wins.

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

- _(none yet — fixes not started)_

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
