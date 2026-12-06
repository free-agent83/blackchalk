# blackchalk: the road to maturity

> Written 2026-12-06 from a read of `main` at `eca0254` (v0.5.0). Goal: blackchalk can carry any
> desktop product's screens at mid-low fidelity, starting with a new SaaS app built in React with
> shadcn/ui. This file is the plan an orchestrator session works from.

## 1. Where it stands

**Strong already**

- **A real design language, held in one place.** `src/tokens.ts` decides every value; spacing,
  type, fills, strokes and wobble (`roughness`) are tokens and CSS variables. Light/dark, a theme
  provider, a global wobble dial (`--sketch-roughness`) and a second body font all work.
- **87 components, 228 stories, axe-clean.** `npm run a11y` scans every story in light and dark
  plus a keyboard sweep: 0 violations at the last run. Most of the June review's a11y findings
  (Select, Tabs, Modal focus, Sidebar) are fixed.
- **Packaging is grown-up.** ESM, types, `"use client"` added after the build, a motion-free
  `blackchalk/static` (about half the bundle), a React-free `blackchalk/tokens`, shadow-root
  embedding, portal redirection.
- **Agent-ready.** `AGENTS.md`, `CATALOG.md` (with "not for, use X instead") and a skill ship in
  the package, and `check:catalog` keeps the catalogue honest. Few libraries have this.
- **Charts work.** The June review said rough.js could not resolve `var()` colours; it can (checked
  live in Storybook). That finding is stale.

**What stops it carrying a SaaS app today**

| # | Gap | Evidence | Why it blocks a SaaS build |
|---|---|---|---|
| 1 | **No component contract for app code** | `forwardRef` in 3 of ~90 components; props don't extend native HTML attributes (`SketchInput` has no `name`, `id`, `onBlur`, `required` except through `inputProps`); no `*Props` types exported; 49 components take no `className` | shadcn forms use react-hook-form, which needs `ref`, `name`, `onBlur`. Tooltips, popovers and `asChild` triggers need refs. Without these every screen grows wrapper divs. |
| 2 | **`SketchButton` has no `type`** | `src/primitives/SketchButton.tsx:79` | Every button inside a `<form>` submits it, Cancel included. |
| 3 | **No floating-layer system** | `SketchDropdown` positions with `position:absolute; top:100%`, no flip, no collision, no portal | Menus, popovers, comboboxes and date pickers clip at the edge of a table, a card or the viewport. Popover, context menu, hover card and command palette can't be built well without it. |
| 4 | **No size or density scale** | Only icon/shape/spinner take a `size`; body text is 24px Caveat | SaaS desktop screens are dense: tables, toolbars, filters, sidebars. Everything is one large size. |
| 5 | **Data table is a display list** | `SketchTable` columns are `{key,label,width}`, rows `Record<string, any>` | No cell rendering, sorting, row selection, sticky header, empty/loading states, row actions. The table is half of most SaaS screens. |
| 6 | **Missing SaaS controls** | see section 3 | Popover, menu, alert dialog, command palette, multi-select, number, file upload, date range, segmented control, label, input group, collapsible, resizable panes… |
| 7 | **No CI, no behaviour tests** | `.github` has templates only; no test runner | Parallel agent sessions need a gate that runs on every branch, not on the owner's Mac. |
| 8 | **Lines re-randomise on redraw** | rough.js `seed` set in 3 files | Shapes jitter on resize and re-render; dense screens shimmer. |
| 9 | **Docs site is behind** | blackchalk.design shows v0.3.0; npm has 0.5.0 | The site is where a human checks a component before using it. |

## 2. The decision that shapes everything: how blackchalk meets shadcn

The app is shadcn. Its screens should look unfinished now and become finished later without being
rebuilt. Three ways to get there:

| Option | What it means | Cost later |
|---|---|---|
| A. Separate libraries | Wireframe screens in `Sketch*`, rebuilt in shadcn when the design settles | Every screen written twice |
| **B. shadcn-shaped API (recommended)** | blackchalk ships a second entry, `blackchalk/ui`, whose exports have shadcn's names, parts and props (`Button` with `variant`/`size`/`asChild`, `Dialog`/`DialogTrigger`/`DialogContent`, `Select`/`SelectTrigger`/`SelectItem`, `Form` on react-hook-form). The app imports from one alias, `@/ui`, pointed at blackchalk or at shadcn's `components/ui` by a build flag, or per screen | Changing fidelity is changing an import |
| C. A shadcn theme | Restyle shadcn with Tailwind to look sketched | Can't draw rough.js lines with CSS; looks like a costume |

**Recommend B, built on Radix primitives** (the same behaviour layer shadcn uses). Radix brings focus
traps, roving focus, typeahead, collision-aware positioning and dismiss handling, already tested.
blackchalk then only paints: rough.js outlines, the halo, the type. That retires most of the
hand-written behaviour behind gaps 3 and 6, and the app already has Radix installed. The existing
`Sketch*` API stays for wireframe-only projects (Delible, the starter) and becomes thin wrappers over
the same internals.

**Staying agnostic (owner, 2026-12-06).** shadcn is the first target, not the only one: someone
should later be able to sketch in blackchalk and swap to MUI, Chakra or their own system. So the
library is built in three layers, and the rules below keep shadcn from leaking into the core:

| Layer | Holds | Knows about shadcn? |
|---|---|---|
| Core (`blackchalk`) | Tokens, the drawn line, the `Sketch*` components with blackchalk's own API (native props, refs, ARIA patterns) | No |
| Behaviour (internal) | Radix today, used inside core components for focus, keys and positioning | No, and never part of the public API |
| Adapters (`blackchalk/ui`, later others) | Thin mappings from a target system's names, parts and props onto core | Only `blackchalk/ui` does |

1. Core names and props are blackchalk's own; shadcn names (`DialogContent`, `asChild`) live only in
   the adapter.
2. No Tailwind anywhere. Styling stays tokens and CSS variables; `className` passes through so
   Tailwind works without being needed.
3. Radix stays inside: no Radix type or prop appears in a core component's public props, so it can
   be swapped (Base UI, hand-written) without a breaking change.
4. Adapters hold no drawing and no behaviour. A check script fails if an adapter file imports
   anything but the core.
5. Tokens also ship as JSON (W3C design-token format), so non-React tools and Figma can read them.
6. Proof before 1.0: a small second adapter spike (MUI-shaped `Button`, `TextField`, `Dialog`) built
   only from the core, validated by the orchestrator itself (typecheck, the import-boundary check,
   a story per piece, a11y clean). If it needs core changes, the core was too shadcn-shaped.

**This changes an earlier rule.** On 2026-10-08 the owner set "add a component only when a piece
repeats". A SaaS build makes the controls repeat by definition, so the rule holds, but the bar
moves: every shadcn control is in scope; organisms (hero, pricing, kanban card) still get built by
hand in the app. Owner to confirm.

## 3. Coverage: what a SaaS app needs that blackchalk lacks

Benchmarked against shadcn/ui (the app's own set), Radix, Atlassian, Polaris and Carbon, then cut
to what a desktop SaaS product uses. ✓ = exists, ◐ = exists but needs work, ✗ = missing.

**Controls (in the library)**

| Area | Status |
|---|---|
| Button | ◐ add `type`, `size`, icon slot, loading state, `asChild` |
| Input, Textarea | ◐ native props, `aria-invalid` state, sizes |
| Label, Field (label + description + error), Input group (prefix/suffix/addon) | ✗ |
| Checkbox, Switch, Radio group, Slider | ◐ native props, refs, sizes |
| Select | ◐ rebuild on Radix Select (groups, separators, scroll, collision) |
| Combobox, Multi-select / tag input | ◐ / ✗ |
| Number input with stepper | ✗ |
| Date picker (field + popover), date range, time | ◐ grid only / ✗ / ✗ |
| File upload / dropzone | ✗ |
| OTP input | ✗ (auth flows) |
| Toggle, Toggle group / segmented control | ✗ |
| Popover, Hover card | ✗ |
| Dropdown menu (submenus, checkbox/radio items, shortcuts), Context menu, Menubar | ◐ / ✗ / ✗ |
| Dialog, Alert dialog (confirm), Sheet | ◐ / ✗ / ✓ (Drawer) |
| Tooltip | ◐ collision-aware positioning |
| Command palette (⌘K) | ✗ |
| Tabs, Accordion, Collapsible | ✓ / ✓ / ✗ |
| Navigation menu, Breadcrumb, Pagination | ✗ / ✓ / ✓ |
| Toast queue (Sonner-style `toast()` API) | ◐ single toast only |
| Data table (column defs with cell render, sort, select, sticky header, row actions, empty, loading; on TanStack Table) | ◐ |
| Resizable panels, Scroll area | ✗ |
| Kbd, Separator, Avatar (image + group), Badge, Skeleton, Progress, Spinner | ✗ / ✓ / ◐ / ✓ / ✓ / ✓ / ✓ |
| Sidebar (collapsible, groups, nested) | ◐ |
| Charts (area, bar, line, pie, sparkline, stacked) | ✓; add a legend and tooltip |

**Patterns (stories and recipes, not components):** sign-in/sign-up, onboarding checklist, dashboard,
list → detail, settings, billing and plans, team and invites, notifications, search results, empty,
error and 404, a form wizard. These prove the system and show agents how to compose it.

**What only blackchalk can do (its reason to exist):** the point is to say "not finished". Make that
first-class: annotation markers with margin notes, placeholder text (scribbled lines, lorem that
reads as placeholder), a "TBD" stamp, sticky-note comments, and a per-region fidelity dial (wobble
and fill), so one screen can be sketchy in one corner and calm in another.

## 4. The plan

Each phase ends with every check green: `typecheck`, `check:tokens`, `check:catalog`, `build`,
`a11y`, and (from phase 1) the interaction tests and CI.

### Phase 0: owner decisions (this week)

1. ✅ **Decided 2026-12-06: option B.** A shadcn-shaped `blackchalk/ui`, on the same behaviour
   layer as the app's shadcn (Radix, unless the app is set up on Base UI).
2. The rule change in section 2.
3. Density: a `compact` density for desktop SaaS, set like dark mode (`data-density`).
4. Body font for app screens: Caveat everywhere, or a calmer running-text face via
   `--sketch-font-body` with Caveat for headings and controls. Dense tables in 24px Caveat are hard
   to read.

### Phase 1: foundations (serial, orchestrator-led; everything else depends on it)

- **The contract,** written down as `docs/contract.md`: every component forwards its ref, spreads
  native props onto its root element, merges `className`, exports its `*Props` type, exposes state as
  `data-state` / `data-disabled` attributes, takes `size` (`sm` / `md` / `lg`) where it has a box.
  Worked example: `SketchButton`, retrofitted first.
- **Density and size tokens** (`--sketch-control-height-*`, a compact type and space step).
- **Floating layer:** add Radix (or `@floating-ui/react` if Radix is declined) and one internal
  `SketchFloating` surface that every popover-like piece uses.
- **Deterministic lines:** derive a rough.js `seed` from a stable id per component, in `sketchSvg`.
- **Tests and CI:** Vitest + Testing Library for behaviour (keys, controlled vs uncontrolled,
  form submission); a GitHub Actions workflow running every check on each branch; Storybook
  screenshot diffs for visual regressions. Changesets for versioning.
- Fix `SketchButton` `type`.

### Phase 2: retrofit the existing controls (parallel, mechanical)

Bring the ~45 interactive and container components up to the contract, in batches by folder:
primitives, form controls, overlays (onto the floating layer), navigation, feedback, layout.
Each batch is one worker brief with the contract as its spec.

### Phase 3: the missing controls (parallel)

In this order, by how often a SaaS screen needs them: Label + Field + Input group → Popover →
Dropdown menu rebuild + Context menu → Alert dialog → Data table v2 → Toast queue → Toggle group →
Multi-select → Number input → Date field + range → Command palette → Collapsible → File upload →
Resizable + Scroll area → Kbd, Hover card, Navigation menu, OTP, Time.

### Phase 4: `blackchalk/ui`, the shadcn-shaped entry

Map every shadcn component name and part onto blackchalk. Document the fidelity switch (an alias in
`tsconfig`/Vite plus a one-line recipe). Prove it with a reference app: convert
`blackchalk-starter` (or a new Vite app) to shadcn, build three screens, flip the alias, and check
both builds render. Optionally publish a shadcn registry so `npx shadcn add` can install pieces.

### Phase 5: the sketch features and the SaaS patterns

Annotation layer, placeholders, TBD stamp, sticky notes, per-region fidelity. Then the pattern
stories from section 3, each built only from the library, as the proof that it covers a product.

### Phase 6: 1.0

Docs site in step with npm (per-component pages with the shadcn mapping), a stable API, deprecation
notes for anything renamed, `CATALOG.md` regrouped for `blackchalk/ui`, and a migration note for
0.x users (Delible).

**1.0 is done when:** the reference SaaS app's screens build entirely from blackchalk with no
hand-written control, flip to shadcn by alias, pass the a11y gate in both themes and both densities,
and CI is green on `main`.

## 5. Running it as a team of sessions

**Mode (owner, 2026-12-06): autonomous.** The orchestrator drives every phase end to end and validates
its own work. It checks in with the owner only on style decisions (the look: new tokens, fonts, line
character) and before an npm publish. Everything else it decides, records here or in BOARD.md, and
reports at the end of each phase.

**Orchestrator (Opus, one session, long-lived).** Owns this plan and a queue file,
`docs/maturity/BOARD.md` (ticket, owner session, branch, status). Writes phase 1 itself, because the
contract is design work every later ticket copies. Then cuts phase 2–5 work into tickets, starts one
Sonnet session per ticket, reviews each branch's diff against the contract, runs the full checks,
and merges. It never hands a worker a decision; open questions come back to it.

**Workers (Sonnet, one per ticket, each in its own worktree).** A brief names: the component(s),
the contract section to follow, the shadcn component it mirrors, and the done line (story, catalogue
row, head comment, interaction test, `a11y --only <Name>` clean, `typecheck` and `build` green). One
writer per file set; overlays and the floating layer go to one worker at a time.

**Why phase 1 can't be parallel:** if five workers each invent how refs, sizes and `data-state`
work, the orchestrator spends the savings reconciling them. Once `SketchButton` shows the contract,
the retrofit is copy-the-pattern work that Sonnet does well.

**Limits on this Mac:** about 23 GB free, under the 30 GB floor. Each worktree with `node_modules`
is about 210 MB and a Storybook build adds more, so keep to three workers at once and delete
worktrees as branches merge. Puppeteer a11y runs are the heaviest step; let workers run
`a11y --only` and the orchestrator run the full suite before merging.

**Rough size:** phase 1 is a few orchestrator sessions; phase 2 is about six worker tickets; phase
3 about 18; phase 4 about four plus the reference app; phase 5 about eight.

## 6. Housekeeping found on the way

- 30 story files have uncommitted changes on `main` (raw px swapped for `space` tokens). Someone's
  work in progress; commit or drop it before the first worker branches off.
- `docs/reviews/2026-06-06-library-quality-review.md` is out of date (charts, `"use client"`, many
  a11y items are fixed). Mark it superseded by this plan.
- `docs/audit/missing-components.md` still lists Tier 1 as the backlog; section 3 replaces it.
- The site's version badge reads v0.3.0.
