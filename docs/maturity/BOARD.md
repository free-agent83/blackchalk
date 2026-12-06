# Work board

The orchestrator's queue for `PLAN.md`. One row per ticket; a worker session owns a ticket on its
own branch, the orchestrator reviews, runs every check and merges. Status: todo, running, review,
merged.

## Phase 1: foundations (orchestrator)

| Ticket | What | Status |
|---|---|---|
| P1-contract | `docs/contract.md`, `useSketchBox`/`useSketchSeed`, control size tokens, compact density | merged `503eb51` |
| P1-button | SketchButton to the contract (exemplar) | merged `503eb51` |
| P1-behaviour | Radix behind `src/_behaviour/`, shared floating panel, SketchPopover | merged `503eb51` |
| P1-tests-ci | Vitest + Testing Library, `check:boundaries`, GitHub Actions | merged `503eb51` |

## Phase 2: retrofit to the contract (workers)

| Ticket | Components | Status |
|---|---|---|
| P2-A fields | SketchInput, SketchTextarea, SketchSearchInput, SketchCheckbox, SketchToggle, SketchRadioGroup, SketchFormField, SketchFormRow, SketchForm | merged `6c4a001` |
| P2-B value controls | SketchSelect (onto Radix Select), SketchCombobox, SketchSlider, SketchRangeSlider, SketchRangeInput, SketchIconRadio(+Group), SketchDatePicker | merged `b749952` |
| P2-C overlays | SketchDialog, SketchModal, SketchDrawer (onto Radix Dialog), SketchDropdown (onto Radix DropdownMenu), SketchTooltip (onto Radix Tooltip) | merged `ce0d686` |
| P2-D navigation | SketchTab, SketchTabs, SketchTabBar, SketchAccordion, SketchSidebar, SketchNavBar, SketchBreadcrumb, SketchPagination, SketchScrollRow, SketchStepper | merged `2b9737e` |
| P2-E display + feedback | SketchCard, SketchText, SketchOutline, SketchShape, SketchIcon, SketchDivider, SketchVerticalDivider, SketchBadge, SketchAvatar, SketchList, SketchListItem, SketchTable (contract only), SketchProgress, SketchSpinner, SketchSkeleton, SketchImagePlaceholder, SketchAlert, SketchToast, SketchEmptyState, SketchMetricTile, SketchButtonGroup, SketchThemeToggle, SketchPaper | merged `256b8e8` |
| P2-F layout, charts, commerce | everything in `layout/`, `patterns/`, `charts/`, `ecommerce/` | merged `06647d9` |

| P2-G cleanup (orchestrator) | One controllable-state hook: fold `_util/useControllable`, `_behaviour/useOpenState` and `_forms/helpers` together; sidebar icons follow control size (16px reads small beside 24px labels) | merged |

| P2-H agent docs (orchestrator, release gate) | Bring `AGENTS.md`, `skills/blackchalk/SKILL.md` and `README.md` up to the contract: value props (`onValueChange`…), sizes and compact density, compound parts, `toast()`, Radix inside, the commands (`npm test`, `check:boundaries`), and drop "no unit test runner". Add `check:agents` so the commands listed in `AGENTS.md` match `package.json` scripts and every component `AGENTS.md`/`SKILL.md` names is exported. | merged `7f37d92` |
| P2-R release 0.6.0 | Changelog with the migration notes from `docs/contract.md`; owner approves the npm publish | released 2026-12-06: npm 0.6.0, tag `v0.6.0`; site moved to 0.6.0 |

## Phase 3: the missing controls (workers, two at a time)

Already landed in phase 2: Popover, Dropdown menu rebuild, Toast queue, Multi-select, Date field +
range, generic Table. Each ticket follows `docs/contract.md`; every new component gets a story, a
`CATALOG.md` row, a head comment, a `*.test.tsx`, and a clean `npm run a11y -- --only <names>`.
Behaviour comes from Radix inside `src/_behaviour/` where Radix has the primitive.

| Ticket | Components | Status |
|---|---|---|
| P3-A form controls | SketchLabel, SketchInputGroup (prefix/suffix/addon), SketchNumberInput (stepper), SketchOTPInput, SketchTimeField, SketchFileUpload (dropzone) | merged `2881106` |
| P3-B menus and overlays | SketchAlertDialog, SketchContextMenu, SketchMenubar, SketchHoverCard, SketchNavigationMenu | merged `8ee3ebd` |
| P3-C structure | SketchCollapsible, SketchToggleGroup (segmented), SketchKbd, SketchScrollArea, SketchResizable (panels) | running |
| P3-D command and data | SketchCommand (⌘K palette, in a dialog or inline), SketchTable v2: sortable columns, row selection, row actions, loading rows | running |
| P3-S site docs (orchestrator) | A page per exported component on blackchalk.design; props tables generated from the types so they can't drift | todo |

## Phase 4: `blackchalk/ui` (PLAN.md section 4)

| Ticket | What | Status |
|---|---|---|
| P4-A adapter | `blackchalk/ui`: shadcn component names and parts mapped onto the core; imports only the public core | todo |
| P4-B second adapter spike (orchestrator) | A small MUI-shaped adapter over the same core, to prove the core stays agnostic | todo |
| P4-C reference app | A Vite + shadcn app with three screens that flips to blackchalk by alias; both builds render | todo |

## Running rules

- At most two worker worktrees at once (owner, 2026-12-06: disk is tight). Remove each worktree and
  its branch as soon as it merges.

## Decisions log

- 2026-12-06 (owner): per-component styling is iterative and never blocks a release. Style notes
  are collected and applied in passes after phase 2; releases go out on function.

- 2026-12-06: option B, Radix inside the core, agnostic layers (PLAN.md section 2).
- 2026-12-06: value props: `onValueChange` / `onCheckedChange` / `onOpenChange`; native fields use
  native `onChange(event)`; old `onChange(value)` kept with a one-time dev warning until 1.0.
- 2026-12-06: compact density steps spacing to ~3/4 and controls one size down (style check-in at the
  phase 1 report).
