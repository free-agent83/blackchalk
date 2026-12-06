# Style notes

Per-component look notes, collected from the owner's reviews (Monolog think-alouds, chat) and the
orchestrator's own checks. Styling is iterative and never blocks a release (owner, 2026-12-06).

**Scope:** *local* changes one component; *system* changes a token or the drawn line everywhere and
needs the owner's OK first; *bug* is behaviour, not look; *decision* is the owner's call.
**Status:** open, proposed, done. Times (`m:ss`) point into Monolog session `821w7v`.

| Component | Note | Source | Scope | Status |
|---|---|---|---|---|
| SketchModal, SketchAlertDialog (any `SketchCard surface`) | The card's flat CSS background runs to the box edge while the drawn outline sits 2px inside it, so a straight-edged grey strip shows past the wobbly line on the right and bottom. Fill should come from the drawing (or stop inside the line). | orchestrator, 2026-12-06 | local (SketchCard) | done: fills drawn under the line (`drawnRect`), dashes drawn once, `check:drawn` guards it |
| SketchStackedBarChart | Bars read short for their values. | orchestrator, 2026-12-06 | local | open |
| All components (Light and Dark sweep) | "Nothing should be straight in this library": the dark half's fill has a hard straight edge down the right column, and dashed/dotted lines appear that break the convention. Fills and dividers must be drawn, never CSS edges. | owner 0:32, 0:48 | system | done: fills drawn under the line (`drawnRect`), dashes drawn once, `check:drawn` guards it |
| Sweep page labels | The section labels (`Primitive/SketchButton`…) are tiny and unreadable. | owner 0:58 | local (story chrome) | open |
| SketchTooltip | The "wider than the room to its right" example runs off the edge. | owner 0:08 | local | open |
| SketchButton (secondary) | Border reads as nearly transparent; hard to see at all. | owner 0:19 | local | open |
| SketchCheckbox | The check mark is tiny, in the corner of the box. | owner 1:14 | local | open |
| SketchCheckbox (Controlled story) | Clicking unchecks it, but it never checks again. | owner 1:19 | bug | done: a remounted tick drew blank; `useSketchBox` now redraws a new svg (test added) |
| SketchToggle | The label text gets a hover state; switches don't usually. Follow switch best practice. | owner 1:28 | local | open |
| SketchInput | Text field still a bit small. | owner 2:19 | local | open |
| SketchPaper story | Dotted grid paper sits on the page's own grid, so nothing shows. | owner 2:59 | local (story) | open |
| SketchTabs (controlled) | Keyboard doesn't move between tabs. | owner 3:13 | bug | done: keys worked; the active underline drew blank after moving (same `useSketchBox` fix) |
| SketchTab (standalone) | Pointer cursor, but clicking does nothing. | owner 3:45 | bug | done: the lone-tab stories are now a working pair |
| SketchTab (Tab Row) | Tabs grow in size clunkily when clicked. | owner 4:17 | local | open |
| SketchShape | Unclear purpose (circle, triangle, square); border thinner than every other border. | owner 4:43 | local | open |
| Sweep page | Storybook jumped to full size and glitched while clicking around. | owner 5:30 | bug | done: Storybook's single-key shortcuts are off (a select's type-to-find sent F) |
| SketchSidebar (collapsed) / phone bottom sheet / select | Clicking Search in the collapsed sidebar lost the sidebar and froze scrolling; a bottom sheet froze the screen; a floating Apple/Apricot/Banana list sat bottom-right over other menus. Overlays on the sweep page lock or leak. | owner 5:56 | bug | done: each sweep story is its own component, and its overlays portal into its own cell |
| SketchDropdownMenu, SketchDrawer triggers | No sign the trigger is active while its menu or drawer is open. Follow best practice. | owner 7:08 | local | open |
| SketchAlert (error) | Error alert shows an X that reads as a second close button; use a warning icon (triangle with !). | owner 7:46 | local | open |
| SketchSpinner | "A bit weird, but I'll live with it." | owner 8:09 | local | open, low |
| SketchScrollRow | The arrow buttons don't scroll. | owner 9:33 | bug | done: the edge chevrons are buttons that page the row (test added) |
| SketchDatePicker | Looks different from the date picker seen earlier on the page. | owner 9:41 | local | open |
| SketchBarChart, SketchLineChart | Axis labels overlap when squashed (months, weekdays). Thin or rotate labels to fit. | owner 10:25 | local | open |
| SketchStackedBarChart | One outline per segment; expected one outline per column with shades inside and no dividing lines. | owner 11:06 | local | open |
| SketchProductCard | Call to action should be full width (or the price beside it). | owner 11:30 | local | done: component removed |
| SketchSpinViewer | Wrong style (spinning radar), and odd to be in the library. | owner 13:20 | decision | done: removed (0.7) |
| ShadowRoot story | A test harness: odd font, "always halo / focus me" buttons. Shouldn't read as a component. | owner 13:39 | local (story) | open |
| SketchPhoneFrame | Looks retro (early iPhone); a white corner overlaps the rounded frame on every corner. | owner 13:51 | local | open |
| Domain-specific components | E-commerce pieces, metric tile, notifications, settings layout: molecules that don't follow design-system norms. Owner: remove them. | owner 9:17, 11:43, 12:00, 12:51 | decision | done: 10 removed (0.7); filter bar, sort select, search bar and rating kept as general controls; settings layout kept |
| Sample content | Diamond/jewellery copy in phone, outline and text stories and the site's text page. | owner 14:20 | — | done `cbca7bc` |
| SketchTable (selected/hover rows) | Row highlight is a flat CSS fill with straight edges (see the "nothing straight" note). | orchestrator, 2026-12-06 | local | done: fills drawn under the line (`drawnRect`), dashes drawn once, `check:drawn` guards it |
| SketchResizable | Only the first handle shows its grip; the second reads as a bare line. | orchestrator, 2026-12-06 | local | open |
