# Component catalogue

This file is the component index an AI coding agent reads first to pick the right blackchalk
component. Each row says what a component is for and what it is not for, naming the neighbouring
component to use instead wherever one exists. Props and their JSDoc live in the type definitions,
`dist/index.d.ts` when installed.

The catalogue covers the common 80%. For a piece it does not have (a hero, a pricing block, a
browser window), build it in the page from `SketchOutline`, `SketchText`, `SketchShape` and the
tokens rather than leaving it out; `AGENTS.md` rule 3 says how.

## Text

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchText | Text in one of eight named styles: display, title, heading (the hand font, bold), lead, body, label, caption (the running-text font) and note (a muted hand-written aside); `size` steps a style along the type scale, `as` changes the element. | SketchPageHeader for a page's title block with its divider, SketchSection for a titled group of content | display |

## Actions

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchButton | Clickable action trigger rendered as a real `<button>`; three variants (`primary` solid fill, `secondary` outlined, `tertiary` text-only). | none | yes |
| SketchButtonGroup | Plain flex row that spaces and wraps `SketchButton` children with a gap and an optional max width; pure layout, holds no state. | SketchButton, this is the wrapper, not a button itself | container |

## Form controls

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchInput | Single-line text field with a rough.js outline; a native `<input>` (ref, `value`/`defaultValue`, `onChange(event)` for react-hook-form's `register()`, plus `onValueChange(value)`), with `size` and `invalid`. | SketchTextarea for multi-line, SketchSearchInput for a search field with an icon | yes |
| SketchTextarea | Multi-line text field, the same rough.js box and native-element behaviour as SketchInput plus a `rows` prop. | SketchInput for a single line | yes |
| SketchSearchInput | Text field pre-fitted with a search icon and a "Search…" placeholder; behaves like SketchInput (native props, `onValueChange`, `size`, `invalid`). | SketchInput for a generic field with no icon | yes |
| SketchCheckbox | Binary checkbox backed by a hidden native `<input type="checkbox">` (submits with a form) with an animated hand-drawn tick; `checked`/`defaultChecked`/`onCheckedChange`, `indeterminate`, `size`, `invalid`; Space or Enter toggles it. | SketchToggle for an instant on/off switch rather than a list checkbox | yes |
| SketchToggle | Pill-and-knob on/off switch backed by a hidden native `<input role="switch">` with a spring-animated knob and an optional inline label; `checked`/`defaultChecked`/`onCheckedChange`, `size`, `invalid`. | SketchCheckbox for a selection-list checkbox | yes |
| SketchSelect | Choose one value from a list, on a Radix Select: a drawn trigger and the shared floating panel (flips, never clips) with a drawn check on the chosen row. Pass `options`, or build it from parts (`SketchSelectTrigger`, `SketchSelectContent`, `SketchSelectItem`, `SketchSelectGroup`, `SketchSelectLabel`, `SketchSelectSeparator`) for groups and custom rows. `value`/`defaultValue`/`onValueChange`, `placeholder`, `name` and `required` (a form submits it), `size`, `invalid`; typeahead on the closed trigger and the open list. | SketchCombobox when the list is long enough to need typing to filter; SketchRadioGroup for a few choices that should stay visible | yes |
| SketchCombobox | A text field that filters a list as it is typed into: an autocomplete and searchable select. The list floats on the shared panel (never clipped); focus stays in the input (`aria-activedescendant`). `value`/`defaultValue`/`onValueChange`, `name`, `emptyText`, `size`, `invalid`; `multiple` turns it into a multi-select or tag input with chips in the field (Backspace removes the last). | SketchSelect for a short list with no typing | yes |
| SketchCommand | A command palette: type to filter actions and pick one with the keyboard, built from parts (`SketchCommandInput`, `SketchCommandList`, `SketchCommandGroup`, `SketchCommandItem`, `SketchCommandEmpty`, `SketchCommandSeparator`), inline or as `SketchCommandDialog` (`open`/`defaultOpen`/`onOpenChange` or a `trigger`; closes on a choice). Items take `onSelect`, `keywords`, `disabled` and a `shortcut` hint; focus stays in the input. The app binds its own ⌘K. | SketchCombobox for choosing a form value, SketchDropdownMenu for a short menu on a button | yes |
| SketchRadioGroup | Text radio-button group; each option is backed by a visually-hidden native `<input type="radio">` for keyboard and screen-reader support; `value`/`defaultValue`/`onValueChange`, `size`, `invalid`. | SketchIconRadioGroup for icon-and-label tiles, SketchSelect for long option lists | yes |
| SketchIconRadio | One icon-and-label tile acting as a radio option, backed by a hidden native `<input type="radio">`; standalone with `checked`/`defaultChecked`/`onCheckedChange`, or as the tile SketchIconRadioGroup renders. | SketchIconRadioGroup to wire up a full option set | yes |
| SketchIconRadioGroup | Row or responsive grid of icon-and-label tiles as one `role="radiogroup"`: native radios (one tab stop, arrow keys move choice and focus, a form submits `name`); `value`/`defaultValue`/`onValueChange`, `size`, `invalid`. | SketchRadioGroup for plain text radios with no icons | yes |
| SketchSlider | Single-number slider with a drawn track and thumb (`role="slider"`): drag, or arrows, Shift or PageUp/PageDown for ten steps, Home and End. `value`/`defaultValue`/`onValueChange`, `onValueCommit`, `min`/`max`/`step`, `name` (hidden input), `size`. | SketchRangeSlider for a two-handle range | yes |
| SketchRangeSlider | Dual-thumb `[low, high]` slider on one track; thumbs never cross and each has the SketchSlider keys. `value`/`defaultValue`/`onValueChange`, `onValueCommit`, `min`/`max`/`step`, `name` (two hidden inputs), `size`. | SketchSlider for a single value | yes |
| SketchRangeInput | Two drawn text fields, minimum and maximum, joined by a dash, for typed numeric range entry; `value`/`defaultValue` as a `[min, max]` pair of strings with `onValueChange`, `minName`/`maxName`, `unit`, `size`, `invalid`. | SketchRangeSlider for a draggable dual-handle slider over the same kind of range | yes |
| SketchDatePicker | Month calendar grid (`role="grid"`) with previous/next navigation and full keyboard day navigation. `value: Date | null`/`defaultValue`/`onValueChange`, `min`/`max`, `disabledDates`, `size`; `mode="range"` picks a `{ from, to }` stretch in two presses. | SketchDateField for a text field that opens it; SketchInput for a plain text field | yes |
| SketchDateField | A text field for a date that opens a SketchDatePicker in a popover: type `2026-12-06` (or any `format`/`parse`) or pick one. `value: Date | null`/`defaultValue`/`onValueChange`, `min`/`max`, `disabledDates`, `name` (submits ISO), `size`, `invalid`. | SketchDatePicker for a calendar that stays on screen; SketchInput for free text | yes |
| SketchDateRangeField | A start and end date in one drawn field that opens a range SketchDatePicker in a popover. `value: { from, to }`/`defaultValue`/`onValueChange`, `min`/`max`, `disabledDates`, `fromName`/`toName`, `size`, `invalid`. | SketchDateField for one day; SketchRangeInput for typed numbers | yes |
| SketchLabel | The name of a control: a real `<label>` in the hand font, with `htmlFor`, a `required` asterisk, `size` and a dimmed `disabled` look. | SketchFormField or SketchFormRow, which label their own control; SketchText for a heading or eyebrow | display |
| SketchInputGroup | A SketchInput with things attached, drawn as one box: `SketchInputGroupAddon` (text or icon before or after: a currency, a unit, `https://`) and `SketchInputGroupButton` (an attached action: Copy, Show). `size`, `invalid`, `disabled` reach the input; works inside SketchFormField. | SketchRangeInput for two related fields, SketchSearchInput for a search box | yes |
| SketchNumberInput | A number with − and + steppers (`role="spinbutton"`): arrows step, PageUp/PageDown take ten, Home/End go to `min`/`max`. `value: number \| null`/`defaultValue`/`onValueChange`, `min`/`max`/`step`/`largeStep`, `name`, `size`, `invalid`. | SketchSlider for picking by dragging, SketchInput for digits that are not a quantity | yes |
| SketchOTPInput | A one-time code in drawn cells over one native input: paste and SMS autofill fill it, Backspace moves back, arrows move. `length`, `charset`, `value`/`defaultValue`/`onValueChange`, `onComplete`, `name`, `size`, `invalid`. | SketchInput for a password or any other text | yes |
| SketchTimeField | A time of day in typed or arrowed segments, shown on a 12 or 24 hour clock (`hourCycle`). `value: "HH:mm" \| null`/`defaultValue`/`onValueChange`, `minuteStep`, `name`, `size`, `invalid`. | SketchDateField for a date, SketchNumberInput for a duration | yes |
| SketchFileUpload | A drop area with a pick button and the chosen files listed with remove buttons; it collects files and does not upload them. `files`/`defaultFiles`/`onFilesChange`, `accept`, `multiple`, `maxSize`, `onFilesRejected`, `name`, `size`, `invalid`. | SketchInput for a path or URL | yes |
| SketchForm | Form container: a real `<form>` (ref and native props pass through) in a SketchCard, laid out vertically; calls `onSubmit` with `preventDefault` already handled. | SketchFormField for a single labelled field within the form | container |
| SketchFormField | Labelled wrapper pairing one control with an optional description and inline error, stacked vertically; wires label, description and error to the control by `id` and sets `invalid` on it. | SketchFormRow for the label beside the control instead of above it, SketchForm for the whole form | container |
| SketchFormRow | Pairs a bold label, with an optional description and error, and a form control in a two-column row; wires them to the control like SketchFormField. | SketchFormField for the label above the control, with inline error support | container |

## Overlays

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchDialog | Low-level dialog shell on a Radix Dialog: a drawn `SketchCard` centred over the page with no dimmed backdrop, portalled into `document.body` or a supplied container. Non-modal by default (page stays live, an outside click does not close it); `modal` blocks the page. Opens from `open`/`defaultOpen`/`onOpenChange` or a `trigger`; Escape closes it; name it with `aria-label`. | SketchModal, which always blocks the page behind a dimmed backdrop and adds a `title` header | container |
| SketchModal | Centred overlay dialog over a dimmed backdrop, built from `SketchModalTitle` (names it), `SketchModalDescription` (describes it) and `SketchModalClose` (closes it), or the `title` prop for a header with a close button. Opens from `open`/`onClose`, `open`/`onOpenChange` or a `trigger`; Escape, a backdrop click or a close button closes it; focus is trapped and returns to what opened it; the page behind is inert and does not scroll. | SketchDialog for a panel that leaves the page live, SketchDrawer for an edge-anchored panel instead of a centred one | container |
| SketchDrawer | Slide-in side or bottom sheet over a dimmed backdrop on a Radix Dialog, with `SketchDrawerTitle`, `SketchDrawerDescription` and `SketchDrawerClose` parts or a `title` header. Opens from `open`/`onClose`, `open`/`onOpenChange` or a `trigger`; focus is trapped and returns to what opened it; slides over the screen of a SketchPhoneFrame. | SketchModal for a centred dialog instead of an edge-anchored panel | container |
| SketchDropdown | The simple wrapper over SketchDropdownMenu: a click-triggered menu of items anchored to any trigger element. Opens on click, Enter, Space or ArrowDown; arrow keys move, typing jumps to an item; a choice, Escape or an outside click closes it and focus returns to the trigger. Flips to stay on screen. | SketchDropdownMenu for submenus, checkbox or radio items, shortcuts and labels; SketchSelect for a native-style value select; SketchCombobox for a searchable select | yes |
| SketchDropdownMenu | A menu of actions built from parts (`SketchDropdownMenuTrigger`, `SketchDropdownMenuContent`, `SketchDropdownMenuItem` with a `shortcut` slot, `SketchDropdownMenuCheckboxItem`, `SketchDropdownMenuRadioGroup`, `SketchDropdownMenuRadioItem`, `SketchDropdownMenuLabel`, `SketchDropdownMenuSeparator`, `SketchDropdownMenuSub`, `SketchDropdownMenuSubTrigger`, `SketchDropdownMenuSubContent`): a table row's "more" button, an account menu, a view menu. Arrow-key navigation, typeahead, submenus; the active item is washed, check and radio marks are drawn; portalled and collision-aware. | SketchDropdown for a short list of plain actions, SketchSelect for choosing a form value, SketchPopover for arbitrary panel content | yes |
| SketchPopover | Floating content anchored to a trigger, built from parts (`SketchPopoverTrigger`, `SketchPopoverContent`, `SketchPopoverClose`, `SketchPopoverAnchor`): a mini form, a filter panel, details on demand. Flips and shifts to stay on screen; Escape or an outside click closes it and focus returns to the trigger. | SketchDropdown for a list of actions, SketchTooltip for a hover hint, SketchModal for a blocking task | yes |
| SketchAlertDialog | A confirm dialog that stops the page until answered, built from parts (`SketchAlertDialogTrigger`, `SketchAlertDialogContent`, `SketchAlertDialogTitle`, `SketchAlertDialogDescription`, `SketchAlertDialogFooter`, `SketchAlertDialogCancel`, `SketchAlertDialogAction`): delete, discard, sign out. `role="alertdialog"`, focus starts on Cancel, a backdrop click does not close it, Escape cancels, focus returns to the trigger; `open`/`defaultOpen`/`onOpenChange`. | SketchModal for a form or a message with no question, `toast()` with an undo for something reversible | yes |
| SketchContextMenu | A menu that opens where you right-click or long-press an area (a row, a file, a canvas), built from parts (`SketchContextMenuTrigger`, `SketchContextMenuContent`, `SketchContextMenuItem`, `SketchContextMenuCheckboxItem`, `SketchContextMenuRadioGroup`, `SketchContextMenuRadioItem`, `SketchContextMenuLabel`, `SketchContextMenuSeparator`, `SketchContextMenuSub`, `SketchContextMenuSubTrigger`, `SketchContextMenuSubContent`) with the same rows as SketchDropdownMenu. The area is focusable, so Shift+F10 or the Menu key opens it; `open`/`onOpenChange`. | SketchDropdownMenu for a menu behind a visible button; never the only way to reach an action | yes |
| SketchHoverCard | A preview card on hover or keyboard focus of a link or name, built from parts (`SketchHoverCardTrigger`, `SketchHoverCardContent`): a profile, a page summary. Focus never moves into it and touch does not open it, so it holds only what the trigger already leads to; `open`/`defaultOpen`/`onOpenChange`, `openDelay`, `closeDelay`. | SketchTooltip for a one-line hint, SketchPopover for anything the user operates | display |
| SketchTooltip | Hover/focus-triggered floating text callout beside its trigger child (`side`, default top), linked via `aria-describedby`. Shows after a short hover delay or at once on keyboard focus, hides on leave, blur or Escape, and flips when there is no room. `SketchTooltipProvider` sets one delay for a whole screen. | SketchAlert or SketchToast for a persistent or timed notification rather than a hover hint, SketchPopover for anything interactive | display |

## Navigation

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchTab | Single tab (`role="tab"`, a native button). Inside a SketchTabs it reads its state from the set by `value`; alone it takes `active`. Its sliding underline is unique per tab set. | SketchTabs for the full tab list | yes |
| SketchTabs | Tabbed panel switcher: an ARIA tablist (arrows/Home/End; Up/Down when `orientation="vertical"`) with the active panel beside it. Give it `tabs`, or compose `SketchTabsList` and `SketchTabsContent` parts with `SketchTab`s; `value`, `defaultValue`, `onValueChange`. | SketchTab for the individual tab item, SketchTabBar for mobile bottom navigation | yes |
| SketchTabBar | Mobile bottom-tab navigation: evenly spaced icon-and-label buttons (or links, with `href` or `as`) with a sketched divider on top; `value`, `defaultValue`, `onValueChange`. | SketchTabs for a desktop tab strip with content panels | yes |
| SketchAccordion | List of collapsible panels with an animated chevron. `type="single"` (default, string `value`) or `"multiple"` (string[]); `size`. | SketchTabs, where panels switch in a strip rather than stacking and expanding | yes |
| SketchCollapsible | One region that shows and hides ("Advanced settings", "Show more"), built from `SketchCollapsibleTrigger` (wraps one element, usually a SketchButton) and `SketchCollapsibleContent`, which animates open like an accordion panel and keeps closed content mounted but unreachable. `open`/`defaultOpen`/`onOpenChange`, `disabled`. | SketchAccordion for a stack of titled sections, SketchPopover for content that floats over the page | yes |
| SketchToggleGroup | Segmented control: a few choices side by side in one drawn box, built from `SketchToggleGroupItem`. `type="single"` (a radio group, one stays chosen unless `deselectable`) or `"multiple"` (a toolbar of pressed buttons); `value`/`defaultValue`/`onValueChange`, `size`; one tab stop, arrow keys move. | SketchTabs for switching panels of content, SketchRadioGroup for a choice a form submits, SketchToggle for one on/off setting | yes |
| SketchSidebar | Vertical navigation list of icon-and-label items; the active item gets a rough.js filled highlight and `aria-current="page"`. Items can be links (`href`, `as`), nested groups (`children`), and the whole sidebar can be `collapsed` to icons; `size`, `value`/`onValueChange`. | SketchNavBar for a horizontal bar, SketchList for a generic list with no active-icon semantics | container |
| SketchMenubar | An app's menu bar (File, Edit, View), built from parts (`SketchMenubarMenu`, `SketchMenubarTrigger`, `SketchMenubarContent`, `SketchMenubarItem`, `SketchMenubarCheckboxItem`, `SketchMenubarRadioGroup`, `SketchMenubarRadioItem`, `SketchMenubarLabel`, `SketchMenubarSeparator`, `SketchMenubarSub`, `SketchMenubarSubTrigger`, `SketchMenubarSubContent`) with the same rows as SketchDropdownMenu. One tab stop; Left and Right move between menus, Escape returns to the menu's name; `value`/`defaultValue`/`onValueChange`, `size`. | SketchNavigationMenu for links to pages, SketchDropdownMenu for a single menu button | yes |
| SketchNavigationMenu | Top-level site or app navigation: a row of links, some opening a panel of links, built from parts (`SketchNavigationMenuList`, `SketchNavigationMenuItem`, `SketchNavigationMenuTrigger`, `SketchNavigationMenuContent`, `SketchNavigationMenuLink`). Links take `href` or `as`, `active` sets `aria-current="page"`, a `description` line is optional; `value`/`defaultValue`/`onValueChange`, `size`. | SketchNavBar for a title bar, SketchSidebar for vertical navigation, SketchMenubar for commands | yes |
| SketchNavBar | Horizontal top bar: a title on the left and an optional action slot on the right, with a divider underneath. | SketchSidebar for vertical navigation, SketchBreadcrumb for a hierarchical trail | container |
| SketchBreadcrumb | Horizontal trail of crumbs separated by "/" (`separator`); crumbs with `href`/`as` are links, with `onClick` buttons; the final crumb renders as bold text with `aria-current="page"`, even when it carries a link or handler. | SketchNavBar for a top bar rather than a trail, SketchPagination for page numbers rather than hierarchy | container |
| SketchPagination | Page navigator: previous/next buttons plus numbered page buttons with automatic ellipsis collapsing; `value`, `defaultValue`, `onValueChange`, `size`. | SketchBreadcrumb for a location trail rather than page numbers | yes |
| SketchScrollRow | Wraps children in a horizontally scrollable strip with fade and chevron edge cues; supports arrow-key and Home/End scrolling. | none | container |
| SketchScrollArea | A box that scrolls with a drawn scrollbar: a long list in a panel, a wide table, a log. `orientation` vertical (default), horizontal or both; give it a height; keyboard-scrollable. | SketchScrollRow for a strip of cards or chips with edge fades, SketchTable `maxHeight` for a long table | container |

## Display

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchCard | Rough.js-bordered content panel; `fill` for a solid backing, `inverted` for a theme-flipped dark surface, `surface` for an opaque backing on portalled content, `as` for another element. Optionally clickable via `onClick`. Compose with its parts: `SketchCardHeader` (holding `SketchCardTitle` and `SketchCardDescription`), `SketchCardContent` and `SketchCardFooter`. | SketchPaper for a page-level texture background, not a bordered panel | container |
| SketchPaper | Dotted-grid paper-texture background that fills its parent and wraps arbitrary children; meant to sit under scrolling page content. | SketchCard for a bordered content panel, not a background texture | container |
| SketchDivider | Thin horizontal rough.js rule. | SketchVerticalDivider for vertical layouts | display |
| SketchVerticalDivider | Thin vertical rough.js rule, stretched to fill a flex row. | SketchDivider for horizontal layouts | display |
| SketchShape | Decorative rough.js primitive, circle, triangle or rectangle, at a given size; purely illustrative, takes no children. | SketchIcon for a semantic glyph, SketchOutline for a shape drawn around content | display |
| SketchOutline | A drawn line around any content, as a rectangle, rounded rectangle, pill or circle, with optional fill, dash, weight and tone; the primitive for hand-building what the catalogue lacks (a browser window, a hero block, a pricing panel). Lays out its children like any box. | SketchCard for a padded content panel, SketchShape for a fixed-size decorative shape with no children | display |
| SketchIcon | Renders a named glyph from the library's fixed icon set as inline stroked SVG paths; `size` takes pixels or a control size (sm, md, lg); decorative unless given an `aria-label`, which makes it an image. An unknown name renders a dashed placeholder box. | SketchShape for decorative geometry, not a semantic glyph | display |
| SketchBadge | Small inline label with a rough.js outline or fill, for tags, status or metadata; `size` sm, md, lg. Give it `onRemove` and it is a removable chip with a real remove button inside. | SketchAvatar for identity rather than status, SketchInventoryBadge for the stock-specific wrapper | display |
| SketchKbd | A keyboard key cap for showing a shortcut (`⌘K`): a small drawn `<kbd>`, `size` sm, md, lg. | SketchButton for something clickable, SketchBadge for a status or tag | display |
| SketchAvatar | Circular identity: the `src` image, or up to two initials (from `initials` or `name`) when there is none or it fails to load; `size` sm, md, lg or pixels; rough.js circle border. `SketchAvatarGroup` overlaps a row of avatars and folds those past `max` into a "+N" avatar. | SketchBadge for status or tags rather than identity | display |
| SketchList | Vertical wrapper that inserts a divider between each child; intended to hold SketchListItems. | SketchTable for columnar, tabular data | container |
| SketchListItem | Single padded row, standalone or inside SketchList; `active` highlights it, `onClick` makes it a keyboard-operable control. | SketchList for the wrapping container, SketchTable for columnar row data | yes |
| SketchTable | Tabular data inside a SketchCard with zebra-striped rows, as a `role="table"`. Generic over the row type: a column's `render(row)` draws a cell; `rowKey` keys rows; `onRowClick` makes rows keyboard-operable; `caption` titles it, `empty` fills it with no rows, `stickyHeader` with `maxHeight` pins the header. Opt-in: `sortable` columns (`sort`/`defaultSort`/`onSortChange`, `compare`, `manualSort`), `selectable` rows with a select-all (`selectedKeys`/`defaultSelectedKeys`/`onSelectedKeysChange`), a `rowActions` column and `loading` skeleton rows. | SketchList for a single-column list rather than columnar data; SketchPagination beside it for paging | yes |

## Feedback

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchProgress | Progress bar (`role="progressbar"`): rough.js fill proportional to a value between a minimum and maximum, with an optional label; `size` sm, md, lg. `value={null}` is indeterminate: a segment sweeps along the bar. | SketchSpinner for a short wait with no known length | display |
| SketchSpinner | Indeterminate hand-drawn loading ring with an orbiting knob (`role="status"`). | SketchProgress for a known, determinate value | display |
| SketchSkeleton | Pulsing rough.js placeholder for content still loading: `shape` line (a text bar), circle (an avatar) or rect (an image or card), or `lines` for several stacked text bars. | SketchSpinner for a generic "working on it" indicator, not shaped like the loading content | display |
| SketchImagePlaceholder | Rough.js framed rectangle with a sketchy icon and optional label, standing in for a missing or unloaded image. | SketchSkeleton for a generic loading placeholder for any content, not image-shaped | display |
| SketchAlert | Inline, persistent status or info banner with a severity icon (info, success, warning or error), a `title`, a `description`, an `action` slot and an optional `onClose` dismiss button; `role="alert"` for warning and error. Parts for hand-composing: `SketchAlertTitle` and `SketchAlertDescription`. | SketchToast for a transient, auto-dismissing overlay notification | display |
| SketchToast | Notifications. `SketchToast` is one fixed-position, auto-dismissing card controlled by `visible`/`onClose` (with the `useSketchToast` hook). `SketchToaster`, mounted once, shows a queue fed from anywhere by `toast(message, options)`, `toast.success`, `toast.error`, `toast.info`, `toast.warning` and `toast.dismiss(id)`: stacked, auto-dismissing, paused on hover and focus, `role="status"`, with an optional action button. | SketchAlert for a persistent inline banner | yes |
| SketchEmptyState | Centred "nothing here yet" placeholder: icon, title, optional description and an optional action slot. | SketchSkeleton for content still loading, not an empty result | display |
| SketchMetricTile | Sketched stat card combining a label, a large value, an optional delta and an optional sparkline; purely presentational. | SketchCard for a generic content panel, not this specific stat composition | display |
| SketchStepper | Step-progress indicator: numbered or dot nodes joined by sketched connectors, driven by a `currentStep` prop with no change handler. | SketchProgress for a percentage or value bar rather than discrete steps | display |

## Data and charts

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchBarChart | Plots labelled numeric values as rough.js bars with sketched axes. Seeded, so inline `data` does not re-scribble; named by `aria-label` plus a generated summary, with a tooltip on each bar for hover and Tab (`tooltip={false}` to drop it). | SketchStackedBarChart when each bar is made of multiple stacked segments | display |
| SketchLineChart | Plots a labelled value series as a rough.js line, optionally filled as an area, with axes and point markers; each point is reachable by Tab and shows its value in a tooltip; named by `aria-label` plus a summary. | SketchSparkline for no axes or labels, a compact inline trend | display |
| SketchPieChart | Plots part-to-whole data as rough.js arc slices with outer labels and a `legend`; an optional `donut` hole; each slice shows value and percentage in a tooltip on hover and Tab. | SketchBarChart for categorical comparison rather than proportions | display |
| SketchSparkline | Draws a compact, axis-less rough.js polyline trend from a plain number array; an image named by `aria-label` with a generated summary, no points to focus. | SketchLineChart when axes, labels and data-point markers are needed | display |
| SketchStackedBarChart | Plots bars built from stacked segment values per category, with a `legend` naming each segment (`series`); each bar lists its segments in a tooltip on hover and Tab. | SketchBarChart for a single value per bar, with no segments | display |

## Layout and page patterns

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchFrame | Full-viewport rough.js card that wraps an entire app screen; sits at the root of a page. | SketchPanel for in-page content grouping, not a viewport-level shell | container |
| SketchPageLayout | Stacks an optional header above a body region, with bottom clearance and no scroll handling of its own; meant to sit inside a SketchFrame. | SketchFrame for the outer viewport-level card | container |
| SketchGrid | Responsive CSS grid that arranges children into up to `columns` columns at any width, dropping to fewer on narrow ones. | SketchPanel for a single grouped block, not a multi-item arrangement | container |
| SketchPanel | Titled rough.js-bordered card for grouping related content on a page; the title is optional. | SketchFrame for the outer viewport-level wrapper | container |
| SketchAppShell | Arranges a `header`, a collapsible `sidebar` (a node, or a function of `{ collapsed }` to hand to SketchSidebar; `collapsible` adds the toggle, `collapsed`/`defaultCollapsed`/`onCollapsedChange` drive it) and main content, stacking the sidebar above content on narrow viewports. | SketchPageLayout for a simpler header plus body, with no sidebar | container |
| SketchPageContainer | Centres children horizontally within a configurable max width and applies consistent page padding. | SketchPageLayout or SketchAppShell for header/sidebar chrome | container |
| SketchPageHeader | Renders a page title, optional description, a `breadcrumb` slot (a list of crumbs or any node) and an `actions` slot, followed by a divider. | SketchSection for a heading block within the page, not the page's own title | container |
| SketchSection | Groups content under an optional heading and description with consistent vertical spacing. | SketchPageHeader for the page-level title | container |
| SketchSettingsLayout | Two-column shell: a nav slot and a content area, side by side on wide screens and stacked on narrow ones. | SketchSplitLayout for the generic two-pane version | container |
| SketchCardGrid | Thin wrapper over SketchGrid defaulting to three columns, for arranging card-like children. | SketchGrid for the generic version, SketchProductGrid for one specialised for product cards | container |
| SketchPhoneFrame | A phone drawn around its children (rounded body, screen and notch) at 390 × 844 by default, or fitted to the content; overlays opened inside it (SketchDrawer, SketchModal, SketchDialog) stay inside the screen. | SketchFrame for a full-viewport app screen, SketchOutline to hand-build another device such as a browser window | container |
| SketchSplitLayout | Two named panes, `left` and `right`, side by side, weighted by a ratio; stacks on narrow screens. | SketchGrid for a generic multi-column grid, SketchSettingsLayout for the nav-and-content specialisation | container |
| SketchResizable | Panels the user resizes by dragging or with arrow keys, built from `SketchResizablePanel` (`defaultSize`, `minSize`, `maxSize` as percentages) and `SketchResizableHandle` (a focusable separator). `orientation` horizontal or vertical, `onLayoutChange(sizes)`, controlled with `sizes`. | SketchSplitLayout for fixed columns that stack on a phone, SketchAppShell for a collapsing app sidebar | yes |

## Commerce

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchProductCard | Single product tile: image placeholder, title, price and an action button, defaulting to "Add to Cart". | SketchProductGrid for the multi-card layout wrapper | yes |
| SketchProductGrid | Responsive grid that arranges product-card children into up to `columns` columns, dropping to fewer on narrow widths. | SketchGrid for the generic layout grid | container |
| SketchPriceTag | Inline price display, with an optional struck-through original price to show a discount. | SketchProductCard for a full product tile, not just the price string | display |
| SketchCartItem | One cart line: image, name, price and a working plus/minus quantity stepper, with an optional remove button. | SketchCartSummary for the order-level totals card, not a line item | yes |
| SketchCartSummary | Order summary card: subtotal, tax, shipping and total rows, plus a Checkout button. | SketchCartItem for a single line item, not the totals card | yes |
| SketchOrderStatus | Horizontal dot-stepper mapping fulfilment steps to a current position; a thin wrapper around SketchStepper. | SketchStepper for the generic stepper | display |
| SketchFilterBar | Row of hand-drawn, toggle-style filter chips; the active chip renders bold with a thicker border. | SketchSortSelect for reordering a single sequence rather than filtering a set | yes |
| SketchSortSelect | A "Sort by:" label paired with a SketchSelect dropdown, for reordering a product listing; takes `value`/`defaultValue`/`onValueChange`, the ref reaches the trigger. | SketchSelect for the generic dropdown | yes |
| SketchSearchBar | Full-width wrapper around SketchSearchInput, for product search; the ref reaches the input, `onValueChange(value)` reports text. | SketchSearchInput for the underlying generic input | yes |
| SketchRating | Five hand-drawn stars showing a numeric rating; a slider set by click or arrow keys, Home and End (`value`/`defaultValue`/`onValueChange`), or an image with `readOnly`. | none | yes |
| SketchInventoryBadge | Wraps SketchBadge, mapping a stock status, in-stock, low-stock or out-of-stock, to a label and badge variant. | SketchBadge for the generic badge, not stock-specific; SketchOrderStatus for fulfilment stage rather than stock level | display |
| SketchCompareTable | Card-based side-by-side attribute comparison table, with products as columns; no row actions. | SketchTable for the generic data table | display |
| SketchSpinViewer | 360-degree-style product image viewer that scrubs through frames by pointer drag, arrow keys or Home/End. | SketchProductCard for a static single-image thumbnail | yes |

## Theming and infrastructure

| Component | For | Not for | Interactive |
|---|---|---|---|
| SketchThemeProvider | Scopes a theme to a subtree: derives the full set of `--sketch-*` CSS custom properties from a theme spec and applies them, plus the paper texture, to a wrapping element. | none | container |
| SketchThemeToggle | Wraps SketchToggle with built-in light/dark theme state, reading and writing `data-theme` on `<html>` and persisting to `localStorage`. | SketchToggle for a generic boolean switch unrelated to theme | yes |
| SketchPortalProvider | Sets the portal container target for every overlay, SketchDialog, SketchModal, SketchDrawer and similar, in its subtree, so embeds can redirect portals away from `document.body`. | none | container |

## Tokens

- `colors`: the greyscale palette (background, foreground, muted, border, accent, overlay), bound to CSS custom properties so it flips with the light/dark theme.
- `fills`: five permitted rough.js fill opacities (strong, mid, light, faint, ghost) for solid fills; never use raw `rgba()` values.
- `strokes`: the two permitted rough.js stroke widths (surface, interactive).
- `roughness`: the rough.js `roughness` values for each drawing context (fine, line, surface, interactive, halo, wash, loose). The theme's `roughness` setting (`--sketch-roughness`) scales all of them at once.
- `space`: the 4px spacing scale used for padding, margin and gap.
- `typography`: the hand font and the running-text font (`fontFamily`, `fontFamilyBody`), the eleven-step type scale in the hand font's real sizes (2xs for uppercase labels, xs, sm, md, lg, xl, 2xl, 3xl, then 4xl, 5xl and 6xl for display headlines on wide screens, 6xl being a hero), line heights (`leading`) and the label's letter spacing (`tracking`).

`blackchalk/tokens` exports these token objects, plus the theme contract and helpers, without React, for use in server code.
