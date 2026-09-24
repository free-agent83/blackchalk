# Embedding blackchalk in a shadow root

blackchalk is designed to drop into a **custom element with an open shadow root**
on a third-party page (micro-frontend, storefront widget, embeddable app) without
leaking styles in or out. Everything here is **additive** — nothing on this page is
required for the ordinary `document`/`:root` case, which is unchanged.

Three pieces make an embed self-contained:

1. **Styles inside the shadow root** — load `blackchalk/styles.host.css` (not
   `styles.css`) so token defaults resolve on `:host`.
2. **Overlays inside the shadow root** — give `SketchDialog`/`SketchModal`/
   `SketchDrawer` a `container` (or wrap the tree in `SketchPortalProvider`) so they
   portal *into* the shadow root instead of the host page's `document.body`.
3. **Fonts in the main document** — `@font-face` is document-scoped and cannot be
   adopted into a shadow root, so `blackchalk/fonts.css` (or your own face) loads in
   the page `<head>`.

On a tight byte budget, also see [motion.md](motion.md): import from `blackchalk/static`
to drop the `motion` runtime (~55 KB gz) entirely while keeping the sketch look.

---

## Why `styles.host.css`

The default `blackchalk/styles.css` scopes its token defaults to `:root`, which does
**not** match inside a shadow root. `blackchalk/styles.host.css` is a generated twin
that emits the same tokens for `:root, :host` (and dark mode for
`[data-theme="dark"], :host([data-theme="dark"])`). Outside a shadow root it behaves
identically — `:host` matches nothing there — so it is safe to use anywhere; it just
*additionally* works inside one. Don't rely on `--sketch-*` inheriting across the
shadow boundary from the host page: that is fragile and breaks the moment the page
sets its own `--sketch-*`. Adopt `styles.host.css` and the tokens are deterministic.

## Recipe

```ts
import { applyTheme, darkTheme, defaultTheme } from "blackchalk/theme";
import { createRoot } from "react-dom/client";

// Your bundler must give you the CSS as a string. With Vite:
//   import sketchHostCss from "blackchalk/styles.host.css?inline";
// or fetch("/path/to/sketch.host.css").then(r => r.text()), or read it at build time.
import sketchHostCss from "blackchalk/styles.host.css?inline";

class DiamanticEmbed extends HTMLElement {
  connectedCallback() {
    const shadow = this.attachShadow({ mode: "open" });

    // 1. Adopt the shadow-ready stylesheet (one constructable sheet, shareable
    //    across many instances).
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(sketchHostCss);
    shadow.adoptedStyleSheets = [sheet];

    // 2. Theme the HOST element. applyTheme sets the --sketch-* vars inline on the
    //    host; they inherit through the boundary into the shadow tree, and win over
    //    the :host defaults. It also toggles data-theme="dark" on the host, which
    //    :host([data-theme="dark"]) keys off for the CSS-only path.
    applyTheme(defaultTheme, this); // or darkTheme

    // 3. Mount React inside the shadow root, and point overlays at it so they stay
    //    in scope (see below).
    const mount = document.createElement("div");
    mount.className = "sketch-paper"; // dotted-paper bg + --sketch-font, optional
    shadow.appendChild(mount);
    createRoot(mount).render(<App shadowRoot={shadow} />);
  }
}
customElements.define("diamantic-embed", DiamanticEmbed);
```

```tsx
import { SketchPortalProvider, SketchModal } from "blackchalk";

function App({ shadowRoot }: { shadowRoot: ShadowRoot }) {
  // Set the portal target once; every overlay in the subtree inherits it.
  return (
    <SketchPortalProvider container={shadowRoot as unknown as Element}>
      {/* …your UI… an overlay here portals INTO the shadow root, not document.body */}
      <SketchModal open onClose={close} title="In-scope modal">…</SketchModal>
    </SketchPortalProvider>
  );
}
```

`SketchPortalProvider` accepts a `ShadowRoot` (or any `Element`) as the container.
A per-overlay `container` prop overrides the provider when you need a different
target for one overlay. Overlays render `null` until the container exists, so it's
safe to pass a ref that fills in after mount.

## Fonts

`@font-face` rules are **document-scoped**: a font face declared in a stylesheet
adopted into a shadow root is *not* applied. So `blackchalk/fonts.css` (which
declares Caveat and sets `--sketch-font`) must be loaded in the **main document**:

```html
<link rel="stylesheet" href="/path/to/blackchalk/fonts.css" />
```

or adopt it onto `document.adoptedStyleSheets`. Once the face is registered in the
document, set `--sketch-font` **inside/on the shadow root** to use it — e.g. via a
theme with a `font.family`, or `applyTheme` on the host. Without this the embed
falls back to the honest generic `cursive` default from `styles.host.css`.

## Dark mode

Two equivalent paths, both supported by `styles.host.css`:

- **JS:** `applyTheme(darkTheme, hostEl)` — sets dark `--sketch-*` inline on the host
  and `data-theme="dark"`.
- **CSS-only:** set `data-theme="dark"` on the host element (or any ancestor inside
  the shadow root). `:host([data-theme="dark"])` supplies the dark tokens.

## Verification

The shadow-root path is gated in the a11y sweep by
`src/embed/ShadowRoot.stories.tsx` (see `docs/a11y-loop/SKILL.md`): it renders the focus halo and a
modal **inside a real open shadow root**, adopting `sketch.host.css`, and asserts the
overlay's `getRootNode()` is the shadow root — axe-green in light + dark.
