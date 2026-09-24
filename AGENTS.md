# AGENTS.md

blackchalk is a hand-drawn, monochrome React component library built on rough.js. This file is
for an AI coding agent building UI with it. It ships inside the npm package, so the same rules sit
at `node_modules/blackchalk/AGENTS.md` at whatever version is installed.

The point of the library is that lo-fi UI stays consistent from one prompt to the next. That only
holds if the output is built from these components and tokens, not redrawn each time.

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
   | Font size | `typography.size` | `fontSize: typography.size.sm` |
   | Font family | `typography.fontFamily` | never name a font |
   | Text and line colour | `colors` | `color: colors.muted` |
   | Solid fills | `fills` | `background: fills.ghost` |
   | rough.js stroke width | `strokes` | `strokeWidth: strokes.interactive` |
   | rough.js wobble | `roughness` | `roughness: roughness.surface` |

   No raw `px`, `rem` or colour literals. Layout geometry (widths, heights, positions) is not a
   token decision and can be written directly.

3. **Pick from the catalogue, compose freely, never redraw a component.** `CATALOG.md` lists every
   component with what it is for, what it is not for, and the neighbour to use instead. Anything
   that can be built by putting existing components together should be. Do not draw a new control
   with rough.js because an existing one is almost right. If nothing fits and nothing composes into
   it, say plainly what is missing instead of improvising one.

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
- A new component needs a story, a row in `CATALOG.md`, a head comment, and a clean a11y scan.
- Accessibility conventions (roles, keys, the focus halo, dialog focus handling) are in
  `docs/a11y-loop/SKILL.md`. Copy what `SketchButton` does when a convention is unclear.
