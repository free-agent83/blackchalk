# blackchalk 0.6.0: release notes (draft, awaiting owner approval to publish)

**Summary:** every component now behaves like the element it renders, so blackchalk can carry a
real product's screens: forms that work with react-hook-form, menus and popovers that stay on screen,
three sizes and a compact density, and the controls a SaaS app needs.

## New

- **The component contract** (`docs/contract.md`, now shipped in the package): every component
  forwards its ref, passes native props through, merges `className`, exports its `*Props` type and
  shows its state as `data-*` attributes.
- **One naming scheme for values:** `value`/`defaultValue`/`onValueChange`, `checked`/`defaultChecked`/
  `onCheckedChange`, `open`/`defaultOpen`/`onOpenChange`. Text fields are native (`onChange(event)`).
- **Sizes and density:** `size="sm" | "md" | "lg"` on every boxed control; `data-density="compact"`
  tightens a whole screen.
- **Overlays on Radix's behaviour layer:** focus, keys, dismissal and collision-aware positioning.
  Radix is internal; no Radix type appears in a public prop.
- **New components and parts:** `SketchPopover`; the `SketchDropdownMenu` family (submenus, shortcuts,
  checkbox and radio items); `SketchSelect` parts; `SketchDateField` and `SketchDateRangeField`;
  multi-select `SketchCombobox`; `SketchModal`/`SketchDrawer` title, description and close parts;
  `SketchTabsList`/`SketchTabsContent` and vertical tabs; `SketchCard` header/title/description/
  content/footer; `SketchAvatarGroup` and avatar images; removable `SketchBadge` chips; a `toast()`
  queue with `SketchToaster`; `SketchAlert` title and actions; a generic `SketchTable` with cell
  renderers, empty state and sticky header; chart legends and value tooltips; a collapsible
  `SketchAppShell` sidebar; `SketchPageHeader` breadcrumb and actions; 17 more icons.
- **Field states:** `invalid` on every field; `SketchFormField` links its `error` and `description`.
- **`SketchButton`:** `type="button"` by default (Cancel in a form no longer submits), `loading`,
  start/end icons, `as="a"`.
- **Lines hold still:** every drawing is seeded, so components and charts no longer re-scribble on
  re-render or resize.
- **Links for routers:** sidebar, breadcrumb and tab-bar items render as links with `aria-current`.

## Breaking changes (see `docs/contract.md`, Migration)

- `SketchInput`, `SketchTextarea`, `SketchSearchInput`: `onChange` now receives the event; use
  `onValueChange` for the string. `value` alone now controls; use `defaultValue` to seed.
- `SketchCheckbox`, `SketchToggle`, `SketchRadioGroup`, `SketchSelect`, `SketchCombobox`, sliders,
  `SketchRangeInput`, `SketchDatePicker`, `SketchRating`, tabs and pagination: the old `onChange`
  and prop names still work for 0.x and warn once in development.
- A defined value prop alone controls a component (no longer needs `onChange` beside it).
- `SketchBadge` renders a `<span>`; dividers are `role="separator"`; `SketchListItem` `onClick` gets
  the event; `SketchAppShell` `topBar` is now `header` (old name still works).
- `SketchSearchBar` lost its wrapping `<div>`.

## Tooling

- Storybook 11 (from 8.6) on Vite 7.
- Behaviour tests (Vitest + Testing Library): 406 tests.
- CI on GitHub Actions: typecheck, tests, token, catalogue, boundary and agent-docs checks, build, and
  the axe sweep in light and dark.
- `AGENTS.md`, the skill and the README updated to the contract; `check:agents` keeps them true.

## To publish (owner)

1. Approve. The orchestrator then bumps `package.json` to 0.6.0, commits `chore(release): blackchalk
   0.6.0`, and adds this entry to the site's changelog (`blackchalk-site/app/(home)/changelog/page.tsx`).
2. `npm publish` runs `prepublishOnly` (every check plus the a11y gate). Publishing needs the owner's
   npm login.
3. Update Delible to the new text-field `onChange`, using the migration notes.
