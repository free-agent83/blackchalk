---
name: blackchalk
description: Use when building or changing UI with blackchalk, the hand-drawn monochrome React component library (imports from "blackchalk", components named Sketch*). Covers picking components, the token rules, page layout and dark mode, so lo-fi screens stay consistent across prompts.
---

# Building UI with blackchalk

blackchalk ships its own rules inside the package. Before writing UI with it:

1. Read `node_modules/blackchalk/AGENTS.md`. It holds the setup and the six rules (monochrome only,
   tokens never raw values, compose from the catalogue, layout patterns, drawn focus, uncontrolled
   components).
2. Read `node_modules/blackchalk/CATALOG.md` and choose every component from it. Each row says what
   the component is for, what it is not for, and which neighbour to use instead.
3. Check props in `node_modules/blackchalk/dist/index.d.ts` before using a component for the first
   time. Do not guess prop names.

Then build:

- Wrap the screen in `SketchPaper` and structure it with the layout patterns (`SketchAppShell`,
  `SketchPageLayout`, `SketchSection`, `SketchCardGrid` and the rest in the catalogue).
- Style anything around the components with the token exports: `space`, `typography.size`,
  `colors`, `fills`. No raw px, rem or colour values.
- If the screen needs something the catalogue does not have and existing components cannot be
  composed into, stop and name what is missing. Do not draw a new component with rough.js.

Before finishing, check the screen against the rules in `AGENTS.md` once more: no colour, no raw
values, no CSS focus rings, nothing redrawn that the catalogue already has.
