# blackchalk — Library Quality Report

> **Last updated: 2026-06-10**

## Executive summary

The single most important fix before a production Next.js 15 / App Router app depends on this package: **add a `"use client"` banner to the build** (`tsup.config.ts`). blackchalk is an entirely client-side component library — hooks, context, portals, motion — shipped as one barrel module with **zero `"use client"` directives**, so importing *any* export into a Server Component (the App Router default) throws at render. Today the Delible webapp only works around this by manually wrapping every consuming file, which contradicts the README's "SSR-friendly" claim.

**Since the original review (2026-06-06), the following categories have changed:**

- **Interactivity (dummy-component bug) — fully fixed.** Every interactive component (Slider, Checkbox, Toggle, Tabs, Pagination, RadioGroup, TabBar, Combobox, DatePicker, IconRadioGroup, Rating, SearchBar, SortSelect) now uses an uncontrolled fallback when only a `value` prop is provided without `onChange`. This was a systemic bug not in the original review findings; it is now resolved across the board (`96a4a93`, `930a237`, `8df6f88`, `4af8899`).
- **Font inheritance — partially fixed.** Caveat is now the bundled default via `--sketch-font` (`889f2bb`). SketchCard surface/inverted variants now pin `var(--sketch-font)` so portalled surfaces (Modal/Dialog/Drawer/Toast) inherit the hand-drawn font (`040fca5`). The dark-theme CSS variable scoping issue for portals is **not fixed** — portalled overlays still lose a scoped provider's colour tokens.
- **Visual fixes — partially landed.** SketchProductCard image is now fluid (`4a6fdd2`). SketchToast close is now a real button (`4a6fdd2`). SketchModal close is now `<span role="button" aria-label="Close">` with a SketchIcon (`9cbee6c`) — has accessible name but still a `<span>` with no `tabIndex={0}`, so not keyboard-focusable by Tab. SketchButtonGroup now centers with `margin: 0 auto` (`4d2713c`). Zebra striping added to SketchCompareTable (visual only; React key bug remains).
- **Core issues remain open:** RSC `"use client"`, chart token bug, a11y keyboard gaps broadly, forwardRef, className passthrough, SketchSearchInput switched to `type="text"` (native clear button gone).
- **New components added since review:** SketchAccordion, SketchRadioGroup, area/donut chart variants, SketchAlert, SketchEmptyState, SketchSkeleton, SketchDrawer, SketchTabBar, SketchCombobox, SketchDatePicker, SketchStackedBarChart. These are not audited in this document.

Beyond the gatekeeper, the library is functional and visually coherent but carries two systemic gaps that recur across the surface: a broken charting layer (CSS `var()` tokens fed to rough.js never resolve, so charts mis-render in *every* theme — High), and pervasive missing escape hatches (no `forwardRef` anywhere, inconsistent `className`/`style` passthrough, no exported `*Props` types, and keyboard/ARIA gaps across most interactive components). Overall read: a promising, well-structured extraction with solid primitives, but **not yet production-grade for an external consumer** — the RSC boundary and chart token bugs are blocking/near-blocking, accessibility is broadly below bar for interactive controls, and the DX contract is inconsistent enough to force wrapper-div workarounds throughout. None of these are architectural dead-ends; they are concentrated, fixable defects.

---

## Critical

No Critical (build-blocking-for-everyone / data-loss / security) findings were identified. The most severe issues are consumer-breaking at integration time and are filed under High below.

---

## High

### Consumer-breaking (RSC/SSR & packaging)

- **No `"use client"` boundary: every component import into a React Server Component throws**
  - Category: rsc-ssr
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/tsup.config.ts:3`
  - What's wrong: The library is client-only (hooks, context, portals, `motion`) but ships zero `"use client"` directives in source or build. The whole public API compiles to one client barrel; `dist/index.js:1` imports React hooks and `dist/index.js:4249` calls `createContext(null)` at module top level. No esbuild/tsup banner injects the directive.
  - Consumer impact: `import { SketchButton } from "blackchalk"` inside any Server Component (the App Router default) throws "You're importing a component that needs `createContext`/`useState`…". Because it's one barrel, importing *any* export pulls the whole client graph and fails. README's "SSR-friendly" claim is false for the App Router; the Delible webapp currently works around it by marking every consuming file `"use client"`.
  - Fix: Add `banner: { js: '"use client";' }` to `tsup.config.ts` so every emitted bundle is a client module; rebuild. Scope the README "SSR-friendly" claim accordingly.

### Component correctness bugs

- **All charts feed CSS `var()` token strings to rough.js, which writes them as SVG presentation attributes that don't resolve — strokes vanish, fills go black**
  - Category: bug
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchBarChart.tsx:38`
  - What's wrong: Every chart passes tokens like `colors.fg` (`"var(--sketch-fg)"`) and `fills.light` into rough.js `stroke`/`fill`. rough.js writes these as raw SVG presentation attributes (`path.setAttribute('stroke', o.stroke)` in `roughjs/bin/svg.js:20`). CSS `var()` is invalid inside SVG presentation attributes, so it falls back to the SVG initial: stroke → `none` (axes, lines, sparklines, all outlines invisible) and fill → `black` (bars, pie slices, line markers render solid black). The root `<svg>` only sets `fontFamily`, and `sketch.css` has no `svg`/`path` rule to compensate.
  - Consumer impact: Charts do not honour the theme at all and render incorrectly out of the box with the documented `{label,value}` data — stroked elements disappear, filled elements go black. Dark mode and `SketchThemeProvider` have no effect on any chart.
  - Fix: Inside each chart's effect, resolve tokens to concrete colors via `getComputedStyle(svg).getPropertyValue('--sketch-fg').trim()` before passing to rough.js, and re-run on theme change (observe `data-theme` or accept a theme dep).

### Accessibility

- **SketchSelect is keyboard-inoperable: trigger and options not focusable**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchSelect.tsx:136`
  - What's wrong: The combobox trigger is a clickable `<div>` with `role="combobox"` on a nested div but no `tabIndex` or keyboard handler. Each option is a div with `role="option"` and `onClick` but no `tabIndex`/key handling. Closes only on outside mousedown, not Escape.
  - Consumer impact: A core form control is completely unusable by keyboard and poorly exposed to screen readers (WCAG 2.1.1, 4.1.2).
  - Fix: Make the trigger focusable (`tabIndex={disabled ? -1 : 0}`) with `onKeyDown` (Enter/Space/ArrowDown to open, Escape to close); implement roving focus / `aria-activedescendant` over options with Arrow/Enter/Escape; move `role="combobox"`/`aria-*` onto the focusable element.

- **SketchTab/SketchTabs: tabs not focusable, no keyboard, no tablist/tabpanel wiring, no `aria-selected`**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchTab.tsx:16`
  - What's wrong: Each tab is a `<div role="tab">` with `onClick` but no `tabIndex`, no `onKeyDown`, and no `aria-selected`. The container has no `role="tablist"`; the content area no `role="tabpanel"`/`aria-labelledby`.
  - Consumer impact: Tabs cannot be reached or switched by keyboard, and selection state / tab-panel relationship is invisible to screen readers (WCAG 2.1.1, 4.1.2).
  - Fix: Add `role="tab"`, `tabIndex={active ? 0 : -1}`, `aria-selected`, and Enter/Space `onKeyDown` in SketchTab; give the row `role="tablist"`, link panel via `role="tabpanel"`/`aria-labelledby`, and add arrow-key roving focus.

- **SketchIconRadio: `role="radio"` element is not focusable and has no keyboard handler**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchIconRadio.tsx:23`
  - What's wrong: `role="radio"`/`aria-checked` sits on an inner content div with no `tabIndex`/`onKeyDown`; the click handler is on the surrounding SketchCard. The radiogroup provides no arrow-key roving navigation.
  - Consumer impact: A radio group is keyboard-unusable — selection cannot be made or moved by keyboard (WCAG 2.1.1, 4.1.2).
  - Fix: Move `role="radio"`/`aria-checked` onto the SketchCard with `tabIndex` (0 for checked/first, -1 otherwise) and Space/Enter `onKeyDown`; add roving-tabindex arrow navigation on the group.

- **SketchSidebar nav items are clickable divs with no keyboard or link/button semantics**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchSidebar.tsx:36`
  - What's wrong: Each nav item is a `<div>` with `onClick`, no `tabIndex`/`role`/`onKeyDown`. Active state is conveyed only by background color + weight, with no `aria-current`.
  - Consumer impact: Primary navigation is keyboard-inoperable and exposes no role or current-page state to screen readers (WCAG 2.1.1, 4.1.2).
  - Fix: Render each item as a real `<button>` (or `<a>` when an href exists), or at minimum add `role`, `tabIndex={0}`, Enter/Space `onKeyDown`, and `aria-current="page"` when active.

> **Partially addressed** — commit `4a6fdd2` — SketchSidebar: dropped the SketchCard wrapper (visual-only change). Nav item keyboard/role/aria-current issues are unchanged.

---

## Medium

### Consumer-breaking (RSC/SSR & packaging)

- **`./theme` subpath is built but missing from `package.json` exports map — `blackchalk/theme` is unresolvable**
  - Category: packaging
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/package.json:16`
  - What's wrong: `tsup.config.ts:4` builds `src/theme/index.ts` to `dist/theme/index.js`+`.d.ts`, but the `exports` map only declares `.` and `./styles.css`. With a modern `exports` field, unlisted subpaths are blocked.
  - Consumer impact: `import { applyTheme, deriveTokens } from "blackchalk/theme"` throws `ERR_PACKAGE_PATH_NOT_EXPORTED`. The built `dist/theme` entry ships but can never be imported.
  - Fix: Add `"./theme": { "types": "./dist/theme/index.d.ts", "import": "./dist/theme/index.js" }` to the exports map — or drop the second tsup entry (theme is already re-exported from the root barrel via `src/index.ts:9`).

### Component correctness bugs

- **`data` in effect deps + no rough.js seed: inline-array data re-roughs the whole chart with new random offsets on every parent render (flicker/jitter)**
  - Category: perf
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchBarChart.tsx:103`
  - What's wrong: Each chart's redraw effect depends on the `data` array *reference*. Passing an inline literal (the common case) yields a new identity every render, re-running the effect, which clears and re-roughs the whole chart. No `seed` is passed to any rough.js call, so each redraw produces different hand-drawn squiggles.
  - Consumer impact: Any consumer passing a freshly-constructed `data` array gets a chart that visibly re-scribbles itself on every unrelated parent re-render — perceptible flicker plus DOM churn. Stories hide this with a module-level `const data`.
  - Fix: Pass a fixed `seed` to every `rc.*` call so redraws are deterministic; optionally key the effect on a stable serialization of `data`.

- **SketchTab uses a hardcoded global `layoutId` — two tab bars on one page share one indicator that flies across the screen**
  - Category: bug
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchTab.tsx:43`
  - What's wrong: The active-tab underline is a `motion.div` with the constant `layoutId="sketch-tab-indicator"`. In motion v12, `layoutId` is matched globally unless wrapped in a `LayoutGroup` — and there is no `LayoutGroup` anywhere in the package.
  - Consumer impact: With two tab bars on one page (settings sections, dual dashboard panels), selecting a tab in one bar makes the underline teleport across the page from the other bar's active tab, or vanish entirely.
  - Fix: Generate a per-instance id in SketchTabs (`useId()`) and either pass `layoutId={`sketch-tab-indicator-${groupId}`}` down or wrap the tab row in `<LayoutGroup id={groupId}>`.

- **SketchSelect is a controlled component that silently drifts — local state updates optimistically and ignores the controlled prop**
  - Category: bug
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchSelect.tsx:72`
  - What's wrong: Though `selected` is controlled, the component copies it into `internalSelected`, renders exclusively from that local state, and on selection sets local state optimistically before/independently of the parent. The sync effect only fires when the controlled value *changes*, so a parent that rejects/transforms/pins the value still sees the UI move.
  - Consumer impact: A consumer treating this as fully controlled (the documented `selected`+`onChange` pattern) loses the controlled contract — a parent that validates/clamps the choice or intentionally keeps `selected` fixed still sees the UI jump to the clicked option.
  - Fix: Render from the prop when controlled — `const selected = controlledSelected !== undefined ? controlledSelected : internalSelected;` — and only call `setInternalSelected` when `controlledSelected === undefined`.

- **SketchScrollRow tears down scroll/resize listeners and transiently nulls the consumer's `scrollRef` on every render when `onScroll`/`scrollRef` is inline**
  - Category: bug
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchScrollRow.tsx:48`
  - What's wrong: The wiring effect lists `onScroll` and `externalRef` in its deps. Passing them inline (the natural usage) makes a new reference every render, re-running the effect: cleanup removes listeners, disconnects the ResizeObserver, and runs `externalRef(null)`; the re-run re-attaches and re-assigns `externalRef(el)`.
  - Consumer impact: Passing `onScroll={(e)=>...}` churns a ResizeObserver and two scroll listeners every parent render, and any external `scrollRef` flickers to null mid-commit — breaking imperative scroll control that reads `scrollRef.current`. The custom handler misses events arriving between teardown and re-attach.
  - Fix: Store `onScroll`/`externalRef` in refs (updated in a tiny effect), depend only on `[checkOverflow]`, and have the listener/ref-assignment read from the refs.

### Accessibility

- **SketchModal: no dialog role, no `aria-modal`, no focus trap, no focus restore, no labelled name**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchModal.tsx:45`
  - What's wrong: The content wrapper carries no `role="dialog"`, `aria-modal`, or `aria-label(ledby)` tying it to the title. Focus is never moved in on open, never trapped, never restored on close; Tab keeps cycling the page behind the overlay.
  - Consumer impact: Screen-reader users aren't told a dialog opened or given its name; keyboard users tab into the inert page behind the modal and lose their place on close (WCAG 4.1.2, 2.4.3).
  - Fix: Add `role="dialog"`, `aria-modal`, and `aria-label`/`aria-labelledby` to the inner card; on open focus the dialog (`tabIndex={-1}`), trap Tab within it, and restore focus to the trigger on close.

- **SketchModal close button is a non-focusable, unlabelled clickable span**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchModal.tsx:74`
  - What's wrong: The close affordance is a `<span>` with `onClick` and a decorative `×` glyph — no `<button>`, `tabIndex`, `role`, keyboard handler, or accessible name.
  - Consumer impact: Keyboard and screen-reader users cannot reach or operate close; SR users hear only "times"/nothing (WCAG 2.1.1, 4.1.2).
  - Fix: Replace the span with `<button type="button" aria-label="Close">` (mark `×` `aria-hidden`) for free focusability, Enter/Space, and button role.

> **Partially addressed** — commit `9cbee6c` — SketchModal close is now `<span role="button" aria-label="Close" className="sketch-interactive">` with a SketchIcon, giving it an accessible name and a hand-drawn affordance. Still a `<span>` with no `tabIndex={0}`, so it is **not keyboard-focusable by Tab**. A proper `<button>` is still needed to fully resolve this finding.

- **SketchDialog renders no dialog semantics and traps no focus**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchDialog.tsx:33`
  - What's wrong: Portals into a plain `motion.div` with no `role="dialog"`, `aria-modal`, accessible name, Escape handler, or focus management, despite presenting as a centered modal surface.
  - Consumer impact: Consumers building dialogs on this primitive ship overlays SR doesn't announce as modal and that keyboard users can't escape or have focus managed for (WCAG 4.1.2, 2.4.3).
  - Fix: Add `role="dialog"` `aria-modal="true"` with an accessible name; on open attach an Escape keydown calling `onClose`, move focus in and restore on close (or use a focus-trap).

- **SketchDropdown trigger is a clickable div with no button role, keyboard, or `aria-expanded`**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchDropdown.tsx:75`
  - What's wrong: Trigger is a `<div onClick>` with no `tabIndex`/`role`/`onKeyDown`/`aria-expanded`/`aria-haspopup`; menu has no `role="menu"`, items no `role="menuitem"`; no Escape-to-close.
  - Consumer impact: Cannot be opened or operated by keyboard; expanded state invisible to AT (WCAG 2.1.1, 4.1.2).
  - Fix: Make the trigger a real button (or `role="button"`+`tabIndex={0}`+Enter/Space) with `aria-haspopup="menu"`/`aria-expanded`; add `role="menu"`/`role="menuitem"` and Escape-to-close returning focus to the trigger.

- **SketchTooltip is mouse-only and not programmatically associated**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchTooltip.tsx:56`
  - What's wrong: Shows only on mouseenter/leave (no focus/blur); bubble has no `role="tooltip"` and isn't linked via `aria-describedby`; trigger wrapper has no `tabIndex`.
  - Consumer impact: Tooltip content is entirely inaccessible to keyboard and screen-reader users (WCAG 1.4.13, 2.1.1, 4.1.2).
  - Fix: Make the wrapper focusable, bind focus+mouse events, give the bubble `role="tooltip"` with a generated id, and set `aria-describedby` on the trigger when visible.

- **SketchToast: no live-region role; close button has no accessible name**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/feedback/SketchToast.tsx:26`
  - What's wrong: The container has no `role="status"`/`alert` or `aria-live`, so SR is never notified on appearance (it's conditionally rendered). The dismiss button's only child is a bare `×`, giving it no accessible name.
  - Consumer impact: Transient notifications are silently missed by SR, and the close button announces meaninglessly (WCAG 4.1.3, 4.1.2).
  - Fix: Add `role="status"`+`aria-live="polite"` (`alert`/`assertive` for errors) to the container; give the dismiss button `aria-label="Dismiss"` — which also requires SketchButton to forward `aria-label` to its inner `<button>` (it currently does not).

> **Partially addressed** — commit `4a6fdd2` — SketchToast close is now `<SketchButton variant="tertiary">` with a close icon, making it keyboard-accessible as a real `<button>`. Still has **no `aria-label`**, so the icon-only button has no accessible name. The `role="status"`/`aria-live` gap on the container is unchanged.

- **SketchListItem clickable item is a div with no keyboard or button/option semantics**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchListItem.tsx:11`
  - What's wrong: When `onClick` is set, the item is a `<div onClick>` with no `tabIndex`/`role`/`onKeyDown`, but presented as interactive.
  - Consumer impact: Clickable rows are unreachable/unactivatable by keyboard and roleless to AT (WCAG 2.1.1, 4.1.2).
  - Fix: When `onClick` is set, add `role="button"`, `tabIndex={0}`, and Enter/Space `onKeyDown` (preventing default for Space).

- **SketchBreadcrumb clickable crumbs are spans with no keyboard or link semantics**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchBreadcrumb.tsx:29`
  - What's wrong: Interactive crumbs are `<span onClick>` with no `tabIndex`/`role`/`onKeyDown`; current page lacks `aria-current="page"`; `<nav>` lacks `aria-label`.
  - Consumer impact: Breadcrumb links can't be operated by keyboard and current location isn't exposed (WCAG 2.1.1, 4.1.2).
  - Fix: Render clickable crumbs as `<button>`/`<a>` styled as spans; add `aria-current="page"` to the last item and `aria-label="Breadcrumb"` to `<nav>`.

- **SketchRating conveys the rating value only visually (SVG has no role/label)**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchRating.tsx:53`
  - What's wrong: Stars are polygons in an `<svg>` with no `role="img"`, `aria-label`, or text alternative; the numeric value is never exposed.
  - Consumer impact: Screen-reader users get no rating information (WCAG 1.1.1).
  - Fix: Add `role="img"` and `aria-label={`Rating: ${rating} out of 5 stars`}` to the `<svg>` (optionally `aria-hidden` the polygons).

- **SketchInput/SketchSearchInput/SketchTextarea provide no way to associate a label**
  - Category: a11y
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchInput.tsx:63`
  - What's wrong: The input primitives expose no `id`/`name`/`aria-label`/`aria-labelledby` and don't forward input attributes, so a real `<label htmlFor>` association is impossible. SketchFormField renders a bare `<label>` with no `htmlFor` and the control as a sibling.
  - Consumer impact: Fields rendered through these components commonly have no accessible name and no clickable label (WCAG 1.3.1, 3.3.2, 4.1.2).
  - Fix: Add `id`/`name`/`aria-label`/`aria-labelledby` (or a `...rest` `InputHTMLAttributes` spread) to each input; give SketchFormField a generated id, set `htmlFor`, and forward it to the child control.

### Dark-theme correctness

- **`applyTheme()` never clears prior inline custom properties — stale `--sketch-font` and overrides persist across theme swaps**
  - Category: bug
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/theme/applyTheme.ts:8`
  - What's wrong: `applyTheme()` only `setProperty`s the current theme's derived tokens and never removes previously-set ones. `deriveTokens()` emits `--sketch-font` and the `overrides` map *conditionally* (`contract.ts:77-78`), so live-swapping themes on the same element (the documented use) strands any inline prop the new theme omits, which keeps winning over the stylesheet.
  - Consumer impact: Switching themes at runtime via the documented imperative API silently retains the previous theme's font and one-off overrides until a full reload — the new theme renders with the wrong typeface/tokens.
  - Fix: Before applying, `removeProperty` the full known `--sketch-*` surface (or every prior override key); simplest robust fix: always emit `--sketch-font` (fall back to a sentinel) and removeProperty override keys absent from the new theme.

> **Partially addressed** — commit `889f2bb` — `--sketch-font` is now always emitted (Caveat via `blackchalk/fonts.css`, or the host's own value); built-in themes no longer hardcode `font.family` so the provider-shadows-host scenario is resolved. The broader concern — stale override keys from a prior theme not being removed by `applyTheme()` — is not addressed.

- **Portalled Modal/Dialog lose a scoped provider's dark theme (render light over dark)**
  - Category: theming
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchModal.tsx:25`
  - What's wrong: SketchModal/SketchDialog `createPortal(..., document.body)`. SketchThemeProvider scopes `--sketch-*` vars and `data-theme` to a wrapping div, not `<html>`. A portal mounts outside that div, so every `var(--sketch-*)` resolves to the `:root` (light) defaults and the `[data-theme="dark"]` block never applies.
  - Consumer impact: A consumer theming a subtree with `<SketchThemeProvider theme={darkTheme}>` (the documented multi-theme pattern) gets a light modal/dialog with a light scrim over their dark UI. Dark mode for portalled overlays only works when the host sets `data-theme="dark"` globally on `<html>`.
  - Fix: Expose the provider's derived vars + `data-theme` via context (or a ref to its div) and wrap the portalled content in a `<div data-theme=... style={vars}>` (or portal into the provider element) so the scope crosses the portal boundary.

> **Partially addressed** — commit `040fca5` — SketchCard surface/inverted variants now pin `var(--sketch-font)` so portalled surfaces (Modal/Dialog/Drawer/Toast) inherit the hand-drawn font correctly. **CSS colour/token scoping is not fixed** — portalled overlays still resolve `--sketch-*` colour tokens from `:root` (light defaults), not from a scoped `SketchThemeProvider`.

### Public API & DX

- **No component uses `forwardRef` — refs are silently dropped on the entire surface**
  - Category: api-dx
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchButton.tsx:238`
  - What's wrong: Not one of the 75 exported components forwards a ref; all are plain function components. Passing `ref` is a no-op.
  - Consumer impact: Consumers cannot focus an input, scroll an item into view, measure a card, anchor a tooltip/popover, or integrate with form libs (react-hook-form `register`, Formik) and headless patterns that require refs. A core library contract is missing.
  - Fix: Wrap each public component in `React.forwardRef` to its outermost DOM element (inputs → the underlying `<input>` so `focus()`/`register()` work) and add `ref` to each props interface.

- **`className` passthrough is present on ~32 components but missing on 43 — no consistent contract**
  - Category: api-dx
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchBadge.tsx:5`
  - What's wrong: Primitives like SketchButton/Card/Input/Select/Toggle accept and merge `className`, but 43 exported components don't accept it at all (SketchBadge, SketchTabs, SketchAvatar, SketchForm, SketchNavBar, SketchPagination, all 4 charts, all 8 patterns, most ecommerce). ~48 components also omit `style`.
  - Consumer impact: Consumers can't add a layout class/margin, test-id wrapper class, or style override to most composed/pattern/chart components without an extra wrapper div, breaking the escape hatch the primitives advertise. You can't predict which components accept `className` without reading source.
  - Fix: Standardize: every exported component accepts `className?` and `style?` applied to its root; codify as a lint rule / PR checklist.

- **All 8 pattern/layout components drop `className`, `style`, and `ref`**
  - Category: api-dx
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/patterns/SketchAppShell.tsx:11`
  - What's wrong: Every `src/patterns/` component hardcodes its inline `style` and accepts only narrow content props; none accept `className`/`style`/`ref` or spread `...rest`. This is the layer the design system explicitly tells consumers to lay out screens with, yet it's the only layer you can't position or hook into. In TS, passing `className`/`style` is a compile error.
  - Consumer impact: Consumers using the documented pattern API can't apply spacing, IDs, test hooks, ARIA, or positioning to layout containers. Wrapping a SketchSplitLayout/SketchCardGrid child in a div breaks its CSS grid track sizing, so there's no clean workaround.
  - Fix: Add `className?`, `style?`, and `...rest: HTMLAttributes` to each pattern's props, merge onto the root (forward `ref` where a DOM handle helps, e.g. AppShell, PageContainer, Section's `<section>`); for SketchCardGrid first add passthrough to the underlying SketchGrid.

- **No chart accepts `className` or `style`**
  - Category: api-dx
  - File: `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchBarChart.tsx:105`
  - What's wrong: All four charts accept only data/size props; the root `<svg>` hardcodes `style={{ fontFamily: 'inherit' }}` and spreads no `...rest`. No way to add a class, margin, transform, `aria-label`, or data attribute, or override the inline style.
  - Consumer impact: Styling and layout require an external wrapper around every chart; the inline `fontFamily` can't be overridden.
  - Fix: Add `className?` and `style?` to each chart, applying `className={className} style={{ fontFamily: "inherit", ...style }}` to the root `<svg>`.

---

## Low

### Component correctness bugs

- **SketchProgress re-roughs the entire bar on every value change with a non-deterministic seed, causing visible shimmer**
  - Category: perf — `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchProgress.tsx:53`
  - What's wrong: The draw effect has `ratio` in its deps, so it re-runs on every `value` change and re-generates both fill and the value-independent outline via `rc.rectangle` with no `seed` (random wobble each redraw).
  - Consumer impact: An animating/incrementing progress bar (the canonical use) shimmers — the whole outline and fill re-wobble each update instead of just the fill growing.
  - Fix: Pass a fixed `seed` to both `rc.rectangle` calls and move the value-independent outline into a separate effect keyed only on `[measuredWidth, height]`.

- **SketchSlider hardcodes `Math.round` on every committed value, so fractional / small-range sliders are unusable**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchSlider.tsx:99`
  - What's wrong: `commitValue` and `aria-valuenow` round to integers; there's no `step` prop, though `value`/`min`/`max` are typed as arbitrary numbers.
  - Consumer impact: An opacity slider `min=0 max=1` yields only 0 or 1; any decimal/small-range slider is broken and SR announces only the rounded integer.
  - Fix: Add `step?: number` (default 1); snap to the step relative to `minValue`, use it for `aria-valuenow`, and use `step` in the keyboard handler (shift = 10× step).

- **SketchStepper (horizontal) divides by zero for a single-step list, leaking Infinity/NaN into rough.js coordinates and inline CSS**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchStepper.tsx:81`
  - What's wrong: `stepSpacing = (...) / (steps.length - 1)` with no guard for length 1 → `Infinity`; node center becomes `NaN`, label widths/offsets become `±Infinity`.
  - Consumer impact: A single-step horizontal stepper renders no usable node and a blown-out label row.
  - Fix: `const denom = Math.max(steps.length - 1, 1);` apply to `stepSpacing` and the svgWidth fallback.

- **SketchTabs: passing `activeIndex` without `onChange` makes tab clicks silently do nothing**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchTabs.tsx:19`
  - What's wrong: `current = activeIndex ?? internalIndex`; `handleChange` writes `internalIndex` only when `onChange` is absent — but `internalIndex` is ignored when `activeIndex` is set, so the active tab freezes with no warning.
  - Consumer impact: Half-controlled consumers (set `activeIndex`, forgot the handler) get an inert tab bar with nothing to diagnose it.
  - Fix: Add a dev-only `console.warn` when `activeIndex != null && onChange == null`, mirroring React's controlled-input warning.

> **Fixed** — commits `930a237`, `4af8899` — SketchTabs (and all other interactive components) now use an uncontrolled fallback when only a value prop is provided without `onChange`. Passing `activeIndex` without `onChange` now stays live.

- **SketchRangeInput renders inputs with `value={undefined}` when min/max are omitted, flipping uncontrolled→controlled**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchRangeInput.tsx:80`
  - What's wrong: Optional `min`/`max` are forwarded as `value` with `onChange` always wired; an undefined value mounts uncontrolled, then triggers React's "changing an uncontrolled input to be controlled" warning on first value.
  - Consumer impact: Partially-controlled/lazily-initialized usage hits a dev-mode warning and a potential value/caret reset.
  - Fix: `value={value ?? ""}` to keep the input controlled from mount.

> **Fixed** — commits `96a4a93`, `8df6f88`, `4af8899` — SketchRangeInput and all input primitives now apply the uncontrolled fallback pattern; undefined-value controlled-input warnings are resolved.

- **SketchBarChart produces negative/inverted bar geometry for negative values**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchBarChart.tsx:78`
  - What's wrong: `maxValue` from `Math.max(...values)` with no zero baseline; negative values yield negative `barH`/below-axis `y`; all-negative data inverts magnitude ordering.
  - Consumer impact: Signed data (deltas/profit-loss) renders silently incorrectly.
  - Fix: Establish a proper domain (`min(0,…)`/`max(0,…)`, place a zero baseline, draw with `Math.abs(barH)`), or document a non-negative constraint.

- **Degenerate single-datapoint rendering: empty Sparkline/line path and full-circle pie arc**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchSparkline.tsx:31`
  - What's wrong: A single point yields `rc.linearPath([[x,y]])`, which returns empty ops (<2 points), so Sparkline is blank and LineChart draws only its dot; a single pie datum gives a start==stop arc that renders degenerately.
  - Consumer impact: One-element Sparkline renders nothing, one-element LineChart shows only a dot, single-category PieChart shows a degenerate arc — all normal inputs.
  - Fix: Special-case `data.length === 1` in Sparkline/LineChart (draw a dot/marker, optionally a flat segment); the pie needs no change.

- **SketchFrame's card background is silently dropped — the "paper" card renders transparent**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/layout/SketchFrame.tsx:30`
  - What's wrong: SketchFrame passes `background` via `style`, but SketchCard deliberately destructures and discards `background`/`backgroundColor` (`SketchCard.tsx:112-119`) and SketchFrame passes no `fill`/`surface`/`inverted`, so no background-painting path activates.
  - Consumer impact: Wrapping an app in SketchFrame yields a hand-drawn border with a see-through interior, not the documented solid paper surface.
  - Fix: Pass `surface` or `fill="var(--sketch-bg)"` to SketchCard instead of the inert `style.background`.

- **SketchFrame provides `null` through FrameContainerContext on first render and never updates it**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/layout/SketchFrame.tsx:34`
  - What's wrong: The Provider reads `containerRef.current` during render (null before commit); SketchFrame holds no state and runs no effect, so it never re-renders to flow the populated node through.
  - Consumer impact: The public `useFrameContainer()` hook returns `null` indefinitely, breaking measure/scroll/portal-positioning relative to the frame.
  - Fix: Use a callback ref into `useState` and pass that state value to the Provider.

- **SketchFrame inner-height calc only offsets half of SketchCard's padding, clipping ~16px of content**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/layout/SketchFrame.tsx:33`
  - What's wrong: Card is `95dvh` with SketchCard's default 16px top+bottom padding (32px), but the inner column is `calc(95dvh - 16px)`; `overflow: hidden` clips the excess.
  - Consumer impact: The bottom ~16px of a full-height framed app (sticky footer, last scroll row) is silently clipped.
  - Fix: Use `calc(95dvh - 32px)`, or pass `padding={0}` to the card and own padding in the column.

- **SketchImagePlaceholder with a numeric width never observes its container, so the hand-drawn SVG desyncs from the actual box size**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/feedback/SketchImagePlaceholder.tsx:26`
  - What's wrong: A numeric `width` short-circuits the measuring effect and never attaches a ResizeObserver, locking `measuredWidth` to the prop while flex/grid shrink or `style`/`className` overrides change the real box.
  - Consumer impact: A fixed-width placeholder in a flex row, constrained grid cell, or with a width override renders a sketch frame that no longer matches its box (overflow or underfill).
  - Fix: Always attach the ResizeObserver (drop the numeric short-circuit) so `measuredWidth` follows `contentRect.width`; optionally add `flexShrink: 0` for the numeric case.

- **Changing only the `label` re-roughs the entire placeholder (frame + icon), causing the whole sketch to re-jitter**
  - Category: perf — `/Users/chrislearey/Documents/Projects/blackchalk/src/feedback/SketchImagePlaceholder.tsx:105`
  - What's wrong: The draw effect's deps include `label` and it regenerates all geometry with no fixed `seed`, so updating only the caption re-rolls the frame and icon.
  - Consumer impact: A placeholder with a runtime-changing label flickers its whole border and icon on every text change.
  - Fix: Pass a stable `seed`, or drop `label` from the draw effect and update the `<text>` in a separate effect.

- **SketchToast `duration` is silently ignored and the toast becomes non-dismissable when `onClose` is omitted**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/feedback/SketchToast.tsx:17`
  - What's wrong: The auto-dismiss timer early-returns on `!onClose`, and the `×` button renders only when `onClose` is set, though `onClose` is typed optional.
  - Consumer impact: A purely controlled toast (driving `visible`, no `onClose`) never auto-dismisses and has no close button, while `duration` is a no-op — with no warning.
  - Fix: Drive auto-dismiss off `visible` and call `onClose?.()` in the timeout; optionally require `onClose` in types or warn in dev.

- **Currency symbol is hardcoded to `$` in SketchCartItem and SketchCartSummary (no currency prop)**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchCartItem.tsx:45`
  - What's wrong: Both render a literal `$` and expose no `currency` prop; baking a symbol into the value string collides, yielding `$£24.00`.
  - Consumer impact: Any non-USD store gets the wrong symbol with no clean fix; inconsistent with SketchPriceTag.
  - Fix: Add `currency?: string` (default `"$"`) to both, threaded into the Row helper.

- **SketchProductCard's fixed-width image overflows narrow SketchProductGrid cells**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchProductCard.tsx:22`
  - What's wrong: `imageWidth = 200` (numeric) makes SketchImagePlaceholder a fixed 200px box; SketchProductGrid uses `repeat(${columns}, 1fr)` with no `minmax()`, so narrow columns are overflowed.
  - Consumer impact: In multi-column/responsive grids the image bleeds past its column; the grid can't be fixed from its side (no style/className).
  - Fix: Render the image fluid (`width="100%"`) and/or use `repeat(${columns}, minmax(0, 1fr))`.

> **Fixed** — commit `4a6fdd2` — SketchProductCard image is now fluid (fills card width, capped at optional `imageWidth`), so the card reflows correctly within its grid cell.

- **SketchCompareTable uses `product.name` and attribute string as React keys (collides on duplicates)**
  - Category: bug — `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchCompareTable.tsx:30`
  - What's wrong: Header/cells key on `product.name`, attribute rows on `attr`; duplicate names or repeated attribute labels trigger duplicate-key warnings and possible mis-reconciliation.
  - Consumer impact: Plausible real data (duplicate names/labels) causes key warnings and incorrect column/row rendering after re-renders.
  - Fix: Key on the array index (`i`/`j`) already in scope, or add an `id` to the Product interface.

> **Partially addressed** — commit `4a6fdd2` — zebra striping was added to SketchCompareTable (visual polish). The React key bug using `product.name`/attribute string as keys is **not fixed**.

### Dark-theme correctness

- **Light SketchThemeProvider nested inside a dark page leaks `color-scheme: dark`**
  - Category: theming — `/Users/chrislearey/Documents/Projects/blackchalk/src/theme/provider.tsx:22`
  - What's wrong: The provider emits `data-theme` only when `mode === "dark"`; inline vars can't override `color-scheme`, set via `[data-theme="dark"]` in `sketch.css:52-54`. With no `[data-theme="light"]` block, a light island inside a dark ancestor inherits `color-scheme: dark` unreset.
  - Consumer impact: Native UI (form-control defaults, scrollbars, UA canvas) inside a light island over a dark page renders dark-scheme, clashing with the intended light theme.
  - Fix: Always emit `data-theme={mode === "dark" ? "dark" : "light"}` and add `[data-theme="light"] { color-scheme: light; }` to `sketch.css`.

- **SketchThemeToggle only toggles `<html>`, ignoring any scoped SketchThemeProvider**
  - Category: theming — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchThemeToggle.tsx:8`
  - What's wrong: `readTheme()`/`applyTheme()` only read/write `data-theme` on `document.documentElement`. Inside a scoped provider, the provider's inline vars override the global cascade, so the toggle appears dead for that subtree; outside one it mutates global state.
  - Consumer impact: In apps using scoped providers (the documented multi-theme story), the bundled toggle does nothing visible or unexpectedly re-skins the whole document.
  - Fix: Give the toggle an optional target (ref/selector) and call `applyTheme(theme, el)` on it; or have the provider expose a context setter the toggle consumes when nested.

- **`darkTheme` derivation does not reproduce the `[data-theme="dark"]` CSS block, despite the docstring claiming it does**
  - Category: theming — `/Users/chrislearey/Documents/Projects/blackchalk/src/theme/themes.ts:18`
  - What's wrong: `deriveTokens(darkTheme)` uses opacity stops 0.4/0.2/0.07/0.05 while the hand-authored CSS dark block uses 0.45/0.3/0.08/0.06.
  - Consumer impact: Dark appearance differs by entry point — borders/dividers are noticeably weaker via the JS provider/`applyTheme` path than via the CSS `data-theme="dark"` path; the documented equivalence is false.
  - Fix: Either correct the docstring or bump the CSS dark block to match `deriveTokens` (preferred — derivation is meant to be the source of truth).

### Accessibility

- **SketchAvatar SVG has no role/label; initials not exposed as text alternative**
  - Category: a11y — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchAvatar.tsx:33`
  - What's wrong: The `<svg>` has no `role="img"`/`aria-label`; initials are an SVG `<text>` node (inconsistently exposed to AT) with no fallback name.
  - Consumer impact: The avatar may announce as nothing/unlabeled; identity is unreliably available (WCAG 1.1.1).
  - Fix: Add `role="img"` and `aria-label` (or an alt/label prop) to the `<svg>`, `aria-hidden` decorative parts, optionally a `<title>`.

### Public API & DX

- **SketchShape exposes no `className` or `style`**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchShape.tsx:5`
  - What's wrong: `SketchShapeProps` declares only shape/size/fill/roughness/stroke/strokeWidth and spreads nothing onto the `<svg>`, though it's a public primitive (SketchVerticalDivider similarly accepts only `style`).
  - Consumer impact: Consumers can't apply margins/positioning or a class/test selector without an extra wrapper.
  - Fix: Add `className?`/`style?` and spread onto the root `<svg>`.

- **Layout primitives (SketchGrid, SketchPanel, SketchPageLayout) drop `className`/`style`**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/layout/SketchGrid.tsx:3`
  - What's wrong: Each renders a hardcoded wrapper div with fixed inline `style` and accepts no `className`/`style`/`ref`.
  - Consumer impact: A consumer can't add a margin, set `grid-column`/`grid-area`, constrain max-width, or measure the region without an extra positioning div — a concrete composition blocker for the documented layout building blocks.
  - Fix: Add `className?`/`style?` (ideally `...rest`+`forwardRef`) spread onto the wrapper; SketchPanel can forward to SketchCard.

- **Charts do not forward a ref to the underlying SVG**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/charts/SketchBarChart.tsx:11`
  - What's wrong: No chart uses `forwardRef`; the internal `svgRef` is private.
  - Consumer impact: Consumers can't get a ref for measurement, export-to-image, tooltip anchoring, or imperative integration without an extra wrapper.
  - Fix: Wrap each chart in `forwardRef<SVGSVGElement>` and merge the forwarded ref with `svgRef`.

- **Most ecommerce components accept no `className`/`style`**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchProductCard.tsx:6`
  - What's wrong: 11 of 12 ecommerce components expose neither `className` nor `style` (only SketchOrderStatus forwards `style`), even though their underlying primitives accept both.
  - Consumer impact: Consumers can't apply spacing, width constraints, test ids, or one-off styling at the call site without wrapper divs, breaking the primitives' expectation.
  - Fix: Add `className?`/`style?` to each, merged/spread onto the root as SketchOrderStatus already does.

- **No component exports its `Props` type**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/dist/index.d.ts:708`
  - What's wrong: 71 `*Props` interfaces are declared but none are exported; the final re-export carries only components plus `ButtonVariant`, `IconName`, `SketchStepperStep`, and tokens.
  - Consumer impact: A consumer building a typed wrapper (`function MyButton(props: SketchButtonProps)`, `Omit<SketchInputProps, 'onChange'>`) has no type to import and must redeclare or fall back to `any`.
  - Fix: Add `export type { SketchXProps }` in each barrel (or `export * from "./SketchX"`) and rebuild.

- **`import "blackchalk/styles.css"` only resolves under exports-aware moduleResolution; real file is `dist/sketch.css`**
  - Category: packaging — `/Users/chrislearey/Documents/Projects/blackchalk/package.json:21`
  - What's wrong: The CSS ships as `dist/sketch.css`, reachable only via the `"./styles.css": "./dist/sketch.css"` alias; there's no physical `styles.css`. Subpath alias resolution requires `moduleResolution` of `bundler`/`node16`/`nodenext`, but the Delible webapp's tsconfig uses legacy `"node"`.
  - Consumer impact: Next's bundler honors it at build time, but classic `node`/`node10` consumers get TS2307 and non-bundler tooling (plain tsc, jest node resolver) fails. The README example isn't portable.
  - Fix: Also emit/copy the CSS to `dist/styles.css` (and point the export at it), or document the moduleResolution requirement.

- **SketchRangeInput reuses `min`/`max` for current values — opposite meaning to SketchSlider/SketchProgress**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchRangeInput.tsx:5`
  - What's wrong: Here `min`/`max` are current selected *values* (strings) with `onMinChange`/`onMaxChange`, but in Slider/Progress they're numeric *bounds*. Same names, opposite semantics and types.
  - Consumer impact: A consumer who learned `min`/`max`=bounds passes bounds to RangeInput and silently gets them rendered as field values; RangeInput offers no actual bound props.
  - Fix: Rename to `minValue`/`maxValue` and free `min`/`max` for true numeric bounds, or align the range family on a shared convention.

- **Inconsistent prop name for the controlled current value: `value` vs `selected` vs `checked`**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchSelect.tsx:13`
  - What's wrong: Input/Textarea/Slider use `value`; Select/SortSelect use `selected`; native `<select>` uses `value`.
  - Consumer impact: Copy-pasting a controlled-input pattern to Select breaks; generic form binders can't treat value-bearing controls uniformly.
  - Fix: Rename to `value` on Select/SortSelect (optionally accept `selected` as a deprecated alias).

- **Non-standard `onChange` signature (value, not event) is undocumented and diverges from React's DOM contract**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/primitives/SketchInput.tsx:10`
  - What's wrong: Input/Textarea/Select/Slider/Checkbox/Toggle type `onChange` as `(value) => void`, documented nowhere, with no `onBlur`/`onFocus`/`name`/`id` passthrough.
  - Consumer impact: react-hook-form/Formik need the event or `name`/`onBlur`, so consumers must write adapters; the silent departure from native semantics is a footgun.
  - Fix: Document the value-first convention and add optional `name`/`id`/`onBlur`/`onFocus` passthrough to the native control.

- **README documents almost none of the 75-component public surface and contradicts the published state**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/README.md:10`
  - What's wrong: 26 lines: install + a two-import snippet + license. No categories, no theme API, no dark mode, no token/prop reference, and it states "Status: early extraction … Not yet published" while the package is 0.1.0 and consumed from npm.
  - Consumer impact: Adopters can't discover the theme provider, dark mode, available components, or prop shapes, and are told it isn't published.
  - Fix: Remove the status line; add component categories, a `SketchThemeProvider` + dark-mode example, and a token/theme API link (point to Storybook for props).

- **Overlapping Modal vs Dialog with divergent, partially-inconsistent APIs**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/composed/SketchModal.tsx:9`
  - What's wrong: Modal (`open`,`onClose`,`title`,`children`; built-in backdrop+escape+title, no className/style) and Dialog (`open`,`children`,`className`,`style`; no onClose/escape/title) overlap in purpose with asymmetric contracts; naming gives no guidance.
  - Consumer impact: Consumers can't predict which overlay to reach for or which props each accepts, forcing wrapping/re-implementation.
  - Fix: Add className/style passthrough to Modal and document the split (Modal = dismissable interactive; Dialog = non-interactive floating card), or rename/merge.

- **Duplicate inline option types (`SketchSelectOption` vs `SortOption`) not exported or shared**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/ecommerce/SketchSortSelect.tsx:4`
  - What's wrong: SortSelect redeclares its own `SortOption` instead of reusing Select's `SketchSelectOption`; neither is exported.
  - Consumer impact: Consumers can't import a canonical `{ value; label }` type and must redeclare; the two shapes can silently drift.
  - Fix: Export a single `SketchSelectOption` from Select, re-export from the barrels, and have SortSelect import it.

- **`tokens.ts` doc references a non-existent file path (`src/index.css`)**
  - Category: api-dx — `/Users/chrislearey/Documents/Projects/blackchalk/src/tokens.ts:4`
  - What's wrong: The docblock (lines ~4 and ~47) says CSS vars are defined in `src/index.css`, but the real stylesheet is `src/styles/sketch.css`.
  - Consumer impact: Anyone following the doc to find/override CSS variables looks for a file that doesn't exist.
  - Fix: Replace both references with `src/styles/sketch.css`.

---

## Area read-outs

- **Consumer-breaking (RSC/SSR & packaging):** Not clean. One High blocker (`"use client"`) plus a Medium unresolvable `./theme` subpath and a Low CSS-resolution portability issue. These are quick, high-leverage fixes concentrated entirely in `tsup.config.ts` and `package.json`. **No change since review.**
- **Component correctness:** Mostly sound primitives. The chart layer retains a High-severity token bug that breaks default rendering in every theme. The dummy-component / interactivity bug — every interactive control freezing without an `onChange` — has been **fully resolved** across Slider, Checkbox, Toggle, Tabs, Pagination, RadioGroup, TabBar, Combobox, DatePicker, IconRadioGroup, Rating, SearchBar, SortSelect (`96a4a93`, `930a237`, `8df6f88`, `4af8899`). A cluster of edge-case bugs (single-datapoint, negative values, controlled-state drift, listener churn) remains open.
- **Accessibility:** Still the weakest area. A11y gaps across interactive controls are broadly open. Two partial improvements: SketchModal close now has an accessible name but remains a non-Tab-focusable `<span>` (`9cbee6c`); SketchToast close is now a real keyboard-accessible `<button>` but still lacks `aria-label` (`4a6fdd2`). No live-region or focus-trap work has landed.
- **Dark-theme correctness:** Partially improved. Font inheritance for portalled surfaces is fixed (`040fca5`, `889f2bb`). CSS colour/token scoping for portalled overlays remains broken. The `applyTheme()` stale-property, `SketchThemeToggle` scope, and JS-vs-CSS derivation divergence are unchanged.
- **Public API & DX:** Consistently inconsistent — unchanged. No `forwardRef`, patchy `className`/`style`, no exported `*Props` types, non-standard `onChange` remain across the surface. SketchProductCard image is now fluid (`4a6fdd2`), resolving the grid overflow issue. SketchSearchInput changed from `type="search"` to `type="text"` (`040fca5`), removing the UA-chrome clear button.
- **New surface (since review):** SketchAccordion, SketchRadioGroup, area/donut chart variants, SketchAlert, SketchEmptyState, SketchSkeleton, SketchDrawer, SketchTabBar, SketchCombobox, SketchDatePicker, SketchStackedBarChart have been added. These components carry the same systemic gaps (no `forwardRef`, patchy `className`, a11y) and are not individually audited here; a follow-up pass is warranted.
