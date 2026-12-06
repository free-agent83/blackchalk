---
name: blackchalk
description: Use when building or changing UI with blackchalk, the hand-drawn monochrome React component library (imports from "blackchalk", components named Sketch*). Covers picking components, the token rules, page layout and dark mode, so lo-fi screens stay consistent across prompts.
---

# Building UI with blackchalk

blackchalk ships its own rules inside the package. Before writing UI with it:

1. Read `node_modules/blackchalk/AGENTS.md`. It holds the setup, where the line sits between the
   library and the page, and the six rules (monochrome only, tokens never raw values, components
   for the common 80% and draw the rest, layout patterns, drawn focus, uncontrolled components).
2. Read `node_modules/blackchalk/CATALOG.md` and choose every component from it. Each row says what
   the component is for, what it is not for, and which neighbour to use instead.
3. Check props in `node_modules/blackchalk/dist/index.d.ts` before using a component for the first
   time. Do not guess prop names.

Then build:

- Wrap the screen in `SketchPaper` and structure it with the layout patterns (`SketchAppShell`,
  `SketchPageLayout`, `SketchSection`, `SketchCardGrid` and the rest in the catalogue).
- Set every piece of text with `SketchText` (display, title, heading, lead, body, label, caption,
  note), so the hierarchy comes from the system.
- Wire controls the blackchalk way: `value`/`defaultValue`/`onValueChange` (and `checked`…,
  `open`…); text fields are native (`onChange(event)`, plus `onValueChange(value)`). Refs and native
  props pass through, so `register()` from react-hook-form works. Use `type="submit"` on the one
  button that submits; others default to `type="button"`.
- Compose overlays and menus from their parts (`SketchPopoverTrigger` + `SketchPopoverContent`, the
  `SketchDropdownMenu…` family); notify with `toast()` and one `SketchToaster`.
- For a dense desktop screen, set `data-density="compact"` on the shell, not smaller sizes one by one.
- Style anything around the components with the token exports: `space`, `typography`, `colors`,
  `fills`. No raw px, rem or colour values.
- If the screen needs something the catalogue does not have and existing components cannot be
  composed into (a hero, a pricing block, a browser window), build it in the page from
  `SketchOutline`, `SketchText`, `SketchShape` and the tokens. Do not leave it out, and do not draw
  it with raw rough.js or CSS borders. If the same hand-built piece keeps coming up, say so.

Before finishing, check the screen against the rules in `AGENTS.md` once more: no colour, no raw
values, no CSS focus rings, nothing redrawn that the catalogue already has, and nothing the brief
asked for left out because the catalogue lacked it.
