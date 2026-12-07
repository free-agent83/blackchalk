# AGENTS.md

blackchalk is a hand-drawn, monochrome React component library built on rough.js. This file is
for an AI coding agent building UI with it. It ships inside the npm package, so the same rules sit
at `node_modules/blackchalk/AGENTS.md` at whatever version is installed.

The point of the library is that lo-fi UI stays consistent from one prompt to the next. That only
holds if the output is built from these components and tokens, not redrawn each time.

**Where the line sits.** blackchalk owns the language and the controls: the tokens, the type
styles, the drawn line, and every control with behaviour or accessibility to get right (buttons,
fields, selects, tabs, dialogs, drawers) plus the layout patterns. It does not try to hold every
larger piece a screen might need. A hero, a pricing block, a browser window or a seating plan is built
by hand in the page, from the primitives and the tokens, and looks native because it is drawn with
the same line and set in the same type.

## Setup, once per app

```tsx
import "blackchalk/styles.css"; // required: every token is a CSS variable defined here
import "blackchalk/fonts.css";  // optional: the bundled Caveat handwriting face
import { SketchPaper, SketchButton } from "blackchalk";
```

Put sketch content inside `SketchPaper` (or an element with the `sketch-paper` class). It sets the
paper background, the dotted grid, the ink colour and the font.

- **Dark mode:** set `data-theme="dark"` on any ancestor, or wrap in `SketchThemeProvider` with
  `darkTheme`.
- **Calmer or scrappier lines:** set `roughness` on the theme, or `--sketch-roughness` on any
  ancestor in CSS. 1 is the system as designed, 0.5 calm, 1.5 scrappy. It scales every drawn line in
  that subtree, components and `SketchOutline` alike.
- **Another hand font:** set `--sketch-font`. The type scale (`--sketch-text-*`) is in the bundled
  Caveat's real sizes, which run large because Caveat draws small, so retune the scale beside it if
  the new face draws bigger.
- **A second font for running text:** set `--sketch-font-body` (or `bodyFont` on the theme).
  `SketchText`'s lead, body, label and caption styles use it; headlines stay in the hand font. Left
  unset, everything uses `--sketch-font`.
- **Dense desktop screens:** set `data-density="compact"` on any ancestor. Spacing tightens and every
  control steps down a size; nothing else changes.
- **Next.js App Router:** the components are client modules and can be rendered from a Server
  Component page. Server code that needs tokens or theme maths imports from `blackchalk/tokens`,
  which has no React in it.
- **No animation:** import from `blackchalk/static` instead of `blackchalk`. Same components, same
  look, no motion runtime.

## The rules

1. **Monochrome only.** There is no colour in this system. Never introduce a hue, a brand colour,
   or a raw `#hex`, `rgb()` or `hsl()`. Ink, surfaces and fills come from `colors` and `fills`.

2. **Tokens, never raw values.** When writing styles around the components:

   | Decision | Token | Example |
   |---|---|---|
   | Spacing (padding, margin, gap) | `space` | `gap: space[3]` (12px) |
   | Text style (headline, label, body…) | `SketchText` | `<SketchText variant="label">` |
   | Font size, outside `SketchText` | `typography.size` | `fontSize: typography.size.sm` |
   | Line height and letter spacing | `typography.leading`, `typography.tracking` | `lineHeight: typography.leading.normal` |
   | Font family | `typography.fontFamily`, `typography.fontFamilyBody` | never name a font |
   | Text and line colour | `colors` | `color: colors.muted` |
   | Solid fills | `fills` | `background: fills.ghost` |
   | rough.js stroke width | `strokes` | `strokeWidth: strokes.interactive` |
   | rough.js wobble | `roughness` | `roughness: roughness.surface` |

   No raw `px`, `rem` or colour literals. Layout geometry (widths, heights, positions) is not a
   token decision and can be written directly.

3. **Components for the common 80%, draw the rest.** `CATALOG.md` lists every component with what
   it is for, what it is not for, and the neighbour to use instead. When one fits, or a few compose
   into what is needed, use them, and never redraw a component that exists because it is almost
   right. When nothing fits (a hero, a pricing block, a browser window, a map), build it in the page
   from `SketchOutline` (a drawn line around anything: rectangle, rounded, pill or circle),
   `SketchText`, `SketchShape` and the tokens. Do not leave it out, and do not draw it with raw
   rough.js or CSS borders. Text always goes through `SketchText` or the type tokens, so hand-built
   pieces share the system's hierarchy. If the same hand-built piece keeps coming up, say so: a
   piece that repeats is the next component.

4. **Build pages from the layout patterns.** `SketchAppShell`, `SketchPageLayout`,
   `SketchPageContainer`, `SketchPageHeader`, `SketchSection`, `SketchSplitLayout`,
   `SketchSettingsLayout`, `SketchCardGrid` and `SketchGrid` hold the page structure, so screens
   agree with each other without hand-written flex and grid.

5. **Focus is drawn, not outlined.** Keyboard focus shows as a hand-drawn halo that the interactive
   components already carry. Never add a CSS `outline`, ring, `box-shadow` or blur as a focus or
   decoration style.

6. **Interactive components work controlled or uncontrolled, with one naming scheme.** A value
   control takes `value`, `defaultValue` and `onValueChange(value)`; a checkable one `checked`,
   `defaultChecked` and `onCheckedChange(checked)`; anything that opens `open`, `defaultOpen` and
   `onOpenChange(open)`. Text fields (`SketchInput`, `SketchTextarea`, `SketchSearchInput`) are
   native: `onChange` receives the event, and `onValueChange` the string. A defined value prop
   controls the component; leave it out (or pass the `default…` prop) and it manages its own state.
   Display-only components (charts, badges, cards, skeletons) are deliberately inert.

7. **Components behave like the element they render.** Every component forwards its `ref` and
   passes native props (`id`, `name`, `onBlur`, `required`, `aria-*`, `data-*`, `className`)
   through, so form libraries such as react-hook-form `register()` work directly. Buttons default to
   `type="button"`; pass `type="submit"` for the one that submits. Boxed controls take
   `size="sm" | "md" | "lg"`. Fields take `invalid`; inside `SketchFormField` an `error` sets it and
   links the message. State shows as `data-state`, `data-disabled`, `data-invalid` attributes.

8. **Larger pieces are built from parts.** Menus, popovers, modals, drawers, selects, tabs and cards
   have parts named after the component, listed in backticks in its `CATALOG.md` row:
   `SketchPopover` > `SketchPopoverTrigger` + `SketchPopoverContent`; `SketchDropdownMenu` >
   `SketchDropdownMenuTrigger` + `SketchDropdownMenuContent` + `SketchDropdownMenuItem`;
   `SketchCard` > `SketchCardHeader` + `SketchCardContent` + `SketchCardFooter`. A trigger part wraps
   one element (usually a `SketchButton`) and renders nothing of its own. Notifications are
   `toast("Saved")` with one `SketchToaster` mounted at the root.

## Where to look

1. **Which component:** `CATALOG.md`.
2. **One component's props:** the type definitions (`dist/index.d.ts`). Props carry JSDoc.
3. **Examples:** the docs at https://blackchalk.design and the live Storybook at
   https://storybook.blackchalk.design.
4. **The component contract and migration notes:** `docs/contract.md` (shipped in the package).
5. **Embedding in a shadow root:** `docs/embedding.md` in the repository.

## Working on blackchalk itself

This section is for changes to the library, in its own repository.

```bash
npm run typecheck        # types
npm test                 # behaviour tests (Vitest + Testing Library): keys, values, refs, forms
npm run check:tokens     # sketch.css and the built-in themes declare the same colours
npm run check:catalog    # CATALOG.md names every exported component and nothing else
npm run check:boundaries # Radix stays inside src/_behaviour/; adapters import only the core
npm run check:agents     # these docs name only real components and real commands
npm run check:drawn      # no CSS backgrounds or borders: fills are drawn, never straight
npm run build            # library build (tsup)
npm run storybook        # the component workshop, port 6006
npm run a11y             # axe-core in light and dark, plus a keyboard sweep, over every story
```

A change is done when all of the above pass; CI runs them on every push.

- Every component uses the tokens above; `src/tokens.ts` is the only place a value is decided.
- A new component earns its place by repeating: the same piece built by hand in more than one
  screen or project, or a control with behaviour that is easy to get wrong (every control a
  product UI needs counts). A list of what other systems have is not a reason on its own. `SketchPhoneFrame` is the worked example: two separate
  projects' phone sketches both built the same phone from `SketchOutline`, so it became a
  component, and gained what hand-built copies lacked (overlays that stay inside the screen).
- Every component follows `docs/contract.md`: refs, native props, value naming, sizes, data
  attributes. `SketchButton` is the worked example.
- A new component needs a story, a row in `CATALOG.md`, a head comment, a behaviour test
  (`*.test.tsx`) and a clean a11y scan.
- Only real components are hand-drawn. A story's chrome (captions naming a size or state,
  section headings, frames that show a stage, the light and dark panels) is plain: Inter, straight
  quiet lines, theme colours. Use the parts in `src/_stories/chrome.tsx`, never `SketchText`, a drawn
  outline or the hand font, so nothing in a story is mistaken for the library.
- A story file's first story is the component's primary one (Storybook's convention: the docs page
  and the all-components page show it). Put the fullest typical use first, with single states and
  edge cases after it, and keep it closed: nothing modal open on load.
- A fill behind a drawn edge is drawn too (`drawnRect` / `fillUnder` in `src/_rough/drawnSurface.ts`),
  never a CSS `background` or `border`: those are straight and show past the line.
- Every component that draws gets its surface through `useSketchBox` (`src/_rough/useSketchBox.ts`),
  which wraps `sketchSvg`, never `rough.svg` directly, so the theme's wobble reaches it and the line
  is seeded and holds still across re-renders.
- Behaviour (focus, keys, dismissal, positioning) comes from Radix, imported only in
  `src/_behaviour/`. No Radix type or prop appears in a public component's props.
- Accessibility conventions (roles, keys, the focus halo, dialog focus handling) are in
  `docs/a11y-loop/SKILL.md`. Copy what `SketchButton` does when a convention is unclear.
