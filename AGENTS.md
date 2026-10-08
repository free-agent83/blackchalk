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

6. **Interactive components work uncontrolled.** Pass `value` and `onChange` to control one, or
   only `value` to seed it and let it manage its own state. Display-only components (charts,
   badges, cards, skeletons) are deliberately inert.

## Where to look

1. **Which component:** `CATALOG.md`.
2. **One component's props:** the type definitions (`dist/index.d.ts`). Props carry JSDoc.
3. **Examples:** the docs at https://blackchalk.design and the live Storybook at
   https://storybook.blackchalk.design.
4. **Embedding in a shadow root:** `docs/embedding.md` in the repository.

## Working on blackchalk itself

This section is for changes to the library, in its own repository.

```bash
npm run typecheck      # types
npm run check:tokens   # sketch.css and the built-in themes declare the same colours
npm run check:catalog  # CATALOG.md names every exported component and nothing else
npm run build          # library build (tsup)
npm run storybook      # the component workshop, port 6006
npm run a11y           # axe-core in light and dark, plus a keyboard sweep, over every story
```

There is no unit test runner. A change is done when all of the above pass.

- Every component uses the tokens above; `src/tokens.ts` is the only place a value is decided.
- A new component earns its place by repeating: the same piece built by hand in more than one
  screen or project, or a control with behaviour that is easy to get wrong. A list of what other
  systems have is not a reason on its own. `SketchPhoneFrame` is the worked example: Delible's phone
  sketches and a marketing homepage both built the same phone from `SketchOutline`, so it became a
  component, and gained what hand-built copies lacked (overlays that stay inside the screen).
- A new component needs a story, a row in `CATALOG.md`, a head comment, and a clean a11y scan.
- Every component that draws gets its surface from `sketchSvg` (`src/_rough/sketchSvg.ts`), never
  `rough.svg` directly, so the theme's wobble setting reaches it.
- Accessibility conventions (roles, keys, the focus halo, dialog focus handling) are in
  `docs/a11y-loop/SKILL.md`. Copy what `SketchButton` does when a convention is unclear.
