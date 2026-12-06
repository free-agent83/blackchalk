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
| P2-B value controls | SketchSelect (onto Radix Select), SketchCombobox, SketchSlider, SketchRangeSlider, SketchRangeInput, SketchIconRadio(+Group), SketchDatePicker | running (p2b-values) |
| P2-C overlays | SketchDialog, SketchModal, SketchDrawer (onto Radix Dialog), SketchDropdown (onto Radix DropdownMenu), SketchTooltip (onto Radix Tooltip) | merged `ce0d686` |
| P2-D navigation | SketchTab, SketchTabs, SketchTabBar, SketchAccordion, SketchSidebar, SketchNavBar, SketchBreadcrumb, SketchPagination, SketchScrollRow, SketchStepper | merged `2b9737e` |
| P2-E display + feedback | SketchCard, SketchText, SketchOutline, SketchShape, SketchIcon, SketchDivider, SketchVerticalDivider, SketchBadge, SketchAvatar, SketchList, SketchListItem, SketchTable (contract only), SketchProgress, SketchSpinner, SketchSkeleton, SketchImagePlaceholder, SketchAlert, SketchToast, SketchEmptyState, SketchMetricTile, SketchButtonGroup, SketchThemeToggle, SketchPaper | merged `256b8e8` |
| P2-F layout, charts, commerce | everything in `layout/`, `patterns/`, `charts/`, `ecommerce/` | running (p2f-rest) |

| P2-G cleanup (orchestrator) | One controllable-state hook: fold `_util/useControllable`, `_behaviour/useOpenState` and `_forms/helpers` together; sidebar icons follow control size (16px reads small beside 24px labels) | todo |

## Phase 3+: see PLAN.md section 4. Tickets are cut when phase 2 lands.

## Running rules

- At most two worker worktrees at once (owner, 2026-12-06: disk is tight). Remove each worktree and
  its branch as soon as it merges.

## Decisions log

- 2026-12-06: option B, Radix inside the core, agnostic layers (PLAN.md section 2).
- 2026-12-06: value props: `onValueChange` / `onCheckedChange` / `onOpenChange`; native fields use
  native `onChange(event)`; old `onChange(value)` kept with a one-time dev warning until 1.0.
- 2026-12-06: compact density steps spacing to ~3/4 and controls one size down (style check-in at the
  phase 1 report).
