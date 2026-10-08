# Blackchalk audit — Dimension 2: Missing components

> **Status (2026-10-08): candidates, not a backlog.** The library now covers the common 80% and
> leaves the rest to be built by hand from `SketchOutline`, `SketchText` and the tokens
> (`AGENTS.md`, rule 3). An item here gets built when it keeps coming up in real screens, or is a
> control that is easy to get wrong; being in other systems is not enough on its own.

**Method:** diff the current 70-component inventory against the component sets of established systems (shadcn/ui, Radix, Material, Ant, Carbon) and conventional UI patterns, then weight by *how often a wireframe/sketch prompt actually needs it*. User-requested items are tagged ★.

> **Status (unreleased, on `main`):** ✅ **All of Tier 1 is built** — Accordion,
> Alert, EmptyState, Skeleton, Drawer, TabBar (mobile nav), Combobox, RadioGroup,
> DatePicker, and chart types (Area, Donut, Stacked bar). Remaining work is Tier 2
> (Popover, Timeline, Tag/Chip input, File upload, Quantity stepper, Menu) and
> Tier 3.

**Current coverage (good):** forms (Input, Textarea, Select, Checkbox, Toggle, Slider, RangeInput, IconRadio, Form/FormField/FormRow), nav (NavBar, Sidebar, Tabs, Breadcrumb, Pagination, Dropdown, ScrollRow, Stepper), data (Table, List, Avatar, Badge, MetricTile, CompareTable, 4 charts), overlays (Modal, Dialog, Tooltip), feedback (Toast, Progress, Spinner), layout/patterns (AppShell, Grid, Panel, PageContainer/Header, Section, Split/SettingsLayout, CardGrid), ecommerce set.

---

## Tier 1 — high-frequency gaps (add first)

| Component | Why | Notes |
|---|---|---|
| **Accordion / Collapse** | Expandable sections (FAQs, settings groups, filters) — in every system, very common in prompts | data-driven `items[]`, one or multi-open |
| **Alert / Banner / Callout** | Inline status/info/warning message — ubiquitous, currently no way to show one | variants by severity (still monochrome: icon + weight) |
| **Empty state** | "No results / no data yet" placeholder w/ icon + CTA — *especially* valuable for low-fi wireframes | |
| **Skeleton loader** | Loading placeholders — modern apps lead with these | could reuse the rough "shimmer" |
| **Drawer / Sheet** | Slide-in panel for filters, detail, **mobile nav** — major overlay gap | side + bottom variants |
| **Mobile bottom-tab nav ★** | Mobile app navigation — user-requested, nothing covers it today | icon+label tab bar pinned bottom |
| **Combobox / Autocomplete ★** | Searchable select — user-requested; Select is static-only | typeahead over `options[]` |
| **Radio group (text)** | Plain radio buttons — only icon-radio exists today | basic form gap |
| **Date picker / Calendar** | Date selection + month view — ubiquitous form need | calendar grid + input |
| **More chart types ★** | User-requested. Priority: **Area, Donut, Stacked/Grouped bar, Gauge/Radial** | extend the rough.js charts; build *after* P0 fluid-chart fix |

## Tier 2 — common, useful

| Component | Why |
|---|---|
| **Popover** | Anchored floating content (richer than Tooltip) — menus, mini-forms |
| **Timeline / Activity feed** | Vertical event list — dashboards, audit logs |
| **Tag / Chip input (multi-select)** | Removable chips, multi-value entry — Badge is display-only |
| **File upload / Dropzone** | Upload affordance — common in forms |
| **Quantity / Number stepper** | +/− numeric input — carts, settings |
| **Menu / Context menu** | Proper action list (Dropdown is close but trigger-bound) |

## Tier 3 — nice-to-have / advanced
Tree view · Kanban board · Command palette (⌘K) · Carousel (ScrollRow is adjacent) · Heatmap / Scatter / Funnel / Radar charts · Code block · Rating **input** (only display Rating exists) · Toast→inline Notification center.

## Already partially covered (don't duplicate)
Dropdown ≈ Menu · ScrollRow ≈ Carousel · Badge ≈ Tag (display) · MetricTile + CardGrid ≈ KPI row · Tooltip ✓ · Pagination ✓.

---

## Recommendation
Build Tier 1 in this order — biggest wireframe coverage per unit effort: **Accordion → Alert → Empty state → Drawer → Mobile tab bar → Combobox → Skeleton → Radio group → Date picker → chart types**. The three user-flagged asks (★) all land in Tier 1.
