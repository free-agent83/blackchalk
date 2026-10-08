# Contributing to blackchalk

Contributions are welcome: new components, fixes, docs and accessibility work. The library has one
job, which is to make lo-fi UI come out the same way every time, whether a person or an agent is
writing it. Most of what follows exists to protect that.

## Setup

```bash
git clone https://github.com/free-agent83/blackchalk.git
cd blackchalk
npm install
npm run storybook   # the component workshop at http://localhost:6006
```

## Before opening a pull request

All of these must pass. There is no unit test runner; these are the gates.

```bash
npm run typecheck
npm run check:tokens    # sketch.css and the built-in themes declare the same colours
npm run check:catalog   # CATALOG.md names every exported component and nothing else
npm run build
npm run a11y            # axe-core in light and dark, plus a keyboard sweep, over every story
```

`npm run a11y` drives a local Chrome through puppeteer-core. If it cannot find Chrome, say so in
the pull request and it will be run before merging.

## The rules

- **Monochrome.** No hue anywhere. Ink, surfaces and fills come from `colors` and `fills` in
  `src/tokens.ts`.
- **Tokens only.** Spacing is `space`, font size is `typography.size`, rough.js wobble is
  `roughness`, stroke width is `strokes`. A raw `px`, `rem` or colour value in a component is a
  bug. If a value genuinely has no token, propose the token in the pull request.
- **Real semantics under the drawing.** Buttons are `<button>`, inputs are `<input>`, custom
  widgets carry the right role and keys. The conventions table is in
  [`docs/a11y-loop/SKILL.md`](docs/a11y-loop/SKILL.md).
- **Drawn focus.** Keyboard focus is the rough.js halo (`src/_focus/`). Never a CSS outline, ring
  or shadow.
- **Works uncontrolled.** An interactive component given only `value` keeps its own state, so a
  static sketch can still be clicked through.

When a convention is unclear, copy what `SketchButton` does.

## Adding a component

The library covers the common 80% and leaves the rest to be built by hand from `SketchOutline`,
`SketchText` and the tokens. So a new component needs a reason beyond "other systems have one":
the same piece built by hand in more than one screen or project, or a control with behaviour or
accessibility that is easy to get wrong. Say which in the pull request. `SketchPhoneFrame` came in
this way: two projects were drawing the same phone from `SketchOutline`.

A new component is done when it has:

1. the component in the right folder under `src/`, exported from that folder's `index.ts`;
2. a head comment saying what it is for;
3. a `*.stories.tsx` beside it covering its states;
4. a row in `CATALOG.md` (what it is for, what it is not for, the neighbour to use instead);
5. a clean `npm run a11y` in both themes.

`docs/audit/missing-components.md` lists components other systems have that this one does not.
It is a list of candidates, not a backlog: each still needs the reason above.

## Commits

Conventional Commits (`feat(tabs): …`, `fix(a11y): …`), small and focused. Say in the body why the
change was needed, not only what changed.
