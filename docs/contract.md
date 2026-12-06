# The component contract

Every component in the core (`blackchalk`) follows these rules, so app code, form libraries and
adapters (`blackchalk/ui` and later ones) can treat them like native elements. `SketchButton` is the
worked example: when a rule is unclear, copy what it does. Written 2026-12-06 for the maturity plan
(`docs/maturity/PLAN.md`).

## 1. It behaves like the element it renders

- **Refs.** Every component forwards its ref to its root focusable element (the `<button>`, the
  `<input>`, the trigger), or to its root element when nothing in it takes focus. Use `forwardRef`
  (React 18 is still supported) and mark it `/* @__PURE__ */`.
- **Native props.** Props extend the root element's own attributes
  (`ComponentPropsWithoutRef<"button">` and so on) and every prop the component does not use itself
  is spread onto that element. `id`, `name`, `onBlur`, `data-*`, `aria-*`, `title`, `tabIndex`
  all reach the DOM without the component listing them.
- **`className` and `style`** are merged with the component's own, never replaced. The caller's
  style wins on a clash.
- **`type="button"`** is the default on every `<button>`, so nothing submits a form by accident.
- **Types are exported.** `SketchButtonProps`, `SketchButtonSize` and so on, from the barrel.

## 2. State is visible to CSS and tests

The root element carries what it is and what state it is in, as data attributes:

| Attribute | When |
|---|---|
| `data-variant` | the component has variants |
| `data-size` | the component has sizes |
| `data-state` | `open`/`closed`, `checked`/`unchecked`, `active`/`inactive`, `on`/`off` |
| `data-disabled` | disabled (present, empty) |
| `data-invalid` | a field in error (and `aria-invalid`) |
| `data-loading` | a busy control (and `aria-busy`) |

## 3. Values: controlled, uncontrolled, and the native way

- **Fields backed by a native input** (`SketchInput`, `SketchTextarea`) take native props:
  `value`/`defaultValue` and `onChange(event)`, so `register()` from react-hook-form works as is. A
  convenience `onValueChange(value)` is called alongside.
- **Custom controls** (select, slider, tabs, toggle group…) take `value`, `defaultValue` and
  `onValueChange(value)`. Checkable controls take `checked`, `defaultChecked` and
  `onCheckedChange(checked)`. Disclosures take `open`, `defaultOpen` and `onOpenChange(open)`.
- A control is controlled when its value prop is defined, and uncontrolled otherwise. When
  controlled it renders from the prop, never from a local copy.
- **Migration:** where a component used `onChange(value)` before, it keeps accepting it for 0.x and
  warns once in development; it is removed at 1.0.

## 4. Sizes and density

- Components with a box take `size: "sm" | "md" | "lg"` (default `"md"`). Sizes read the control
  tokens (`control.sm.text`, `control.md.paddingY`…), never raw values.
- `data-density="compact"` on any ancestor (or `density: "compact"` on the theme) steps every control
  and the spacing scale down, for dense desktop screens. Components do nothing to support it beyond
  reading the tokens.

## 5. Drawing

- Every drawn surface comes from `sketchSvg`, through the `useSketchBox` hook where the shape follows
  the element's size. Never `rough.svg` directly.
- Every drawing is **seeded** from the component instance (`useSketchSeed`), so a line keeps its
  shape across re-renders and resizes instead of re-scribbling.
- Focus is the drawn halo (`SketchFocusHalo`); no CSS outline, ring or shadow.

## 6. What the core does not do

The core stays agnostic (`PLAN.md`, "Staying agnostic"):

- No component name, part name or prop borrowed from one outside system (`asChild`, `DialogContent`).
  Those live in that system's adapter. Polymorphism in the core is `as`.
- No Tailwind and no class-name dependency for styling; tokens and CSS variables only.
- The behaviour layer (Radix) is internal: no Radix type or prop appears in a core component's public
  props.

## 7. Done means

A component meets the contract when it has: the above; a head comment; a story per variant and
size; a row in `CATALOG.md`; an interaction test (`*.test.tsx`) for its keys, its controlled and
uncontrolled behaviour and its ref; a clean `npm run a11y -- --only <Name>`; and `typecheck`,
`check:tokens`, `check:catalog`, `check:boundaries` and `build` green.

## Migration

### Form fields (P2-A, 0.x)

- **`SketchInput`, `SketchTextarea`, `SketchSearchInput`: `onChange` is now the native event handler.**
  It used to be called with the new string. A caller cannot be detected from the function, so there
  is no compatibility shim: change `onChange={setValue}` to `onValueChange={setValue}` (or
  `onChange={(e) => setValue(e.target.value)}`). Both are called on every edit. In TypeScript the
  old form no longer type-checks, so the break is loud. The same change applies to the wrappers
  that forwarded it (`SketchSearchBar` keeps its own `onChange(value)` API).
- **`value` alone now controls.** A text field used to be controlled only when both `value` and
  `onChange` were given. It follows the native rule now: `value` defined means controlled. Use
  `defaultValue` for a field that seeds itself and then manages its own text.
- **`SketchCheckbox`, `SketchToggle`: `onChange(checked)` is kept as a deprecated alias** of
  `onCheckedChange(checked)`, and warns once in development. `checked` alone now controls (use
  `defaultChecked` to seed). Both render a hidden native `<input type="checkbox">` and forward their
  ref to it; the `role="checkbox"`/`role="switch"` element is that input, so a form submits it.
- **`SketchRadioGroup`: `onChange(value)` is kept as a deprecated alias** of `onValueChange(value)`.
  `value` alone now controls; `defaultValue` seeds. The ref reaches the first option's input.
- **`SketchInput` `inputProps`** still works but is deprecated: pass the attributes directly.
- **No placeholder-as-name fallback.** The text fields no longer set `aria-label` from the
  placeholder; a native input is named by its placeholder anyway. A visible `<label>` (or
  `SketchFormField`) now wins instead of being overridden.
- `SketchFormField`'s `label` and `SketchFormRow`'s `label`/`description` accept any node, and both
  wire their single child control by `id`.
