import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { SketchModal } from "../composed/SketchModal";
import { SketchButton } from "../primitives";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { applyTheme, darkTheme, defaultTheme } from "../theme";
import { colors, typography } from "../tokens";
// The shadow-DOM-ready CSS twin, as text — adopted into the shadow root below.
// Generated (gitignored) by scripts/gen-host-css.mjs; present after the prestorybook
// / prebuild-storybook hook runs.
import sketchHostCss from "../styles/sketch.host.css?inline";

/**
 * BC-4 — shadow-root a11y harness (see docs/embedding.md, docs/a11y-loop/SKILL.md).
 *
 * Renders blackchalk INSIDE a real open shadow root, the way an embed on a third-party page
 * mounts it: `sketch.host.css` adopted via `adoptedStyleSheets`, the theme applied to
 * the shadow host, and content portalled *into* the shadow root. This keeps BC-1
 * (`container` prop) and BC-2 (`:host` theming) gated by the normal a11y sweep —
 * axe-core flattens open shadow DOM, so `#storybook-root` scanning reaches inside.
 */

/** Attach an open shadow root to a host element, adopt the host stylesheet, and give
 *  back a themed mount point inside it. Theme follows the Storybook `theme` global. */
function useShadowStage(dark: boolean) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<{ shadow: ShadowRoot; mount: HTMLElement } | null>(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    // Adopt the shadow-ready stylesheet (constructable sheet), with a <style> fallback.
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(sketchHostCss);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      const style = document.createElement("style");
      style.textContent = sketchHostCss;
      shadow.appendChild(style);
    }
    let mount = shadow.querySelector<HTMLElement>("#bc-shadow-mount");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "bc-shadow-mount";
      mount.className = "sketch-paper";
      mount.style.padding = "24px";
      mount.style.minHeight = "220px";
      shadow.appendChild(mount);
    }
    setStage({ shadow, mount });
  }, []);

  // Theme the HOST element: applyTheme sets --sketch-* inline (they inherit across the
  // boundary and win over the :host defaults) + toggles data-theme on the host.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    applyTheme(dark ? darkTheme : defaultTheme, host);
    // As docs/embedding.md says: the face is registered in the document (fonts.css), and the
    // embed names it on the host, or the shadow root falls back to the generic `cursive`.
    host.style.setProperty("--sketch-font", "Caveat, cursive");
  }, [dark]);

  return { hostRef, stage };
}

/** Host wrapper — renders `children` into the shadow root via a portal. */
function ShadowStage({ dark, children }: { dark: boolean; children: (shadow: ShadowRoot) => ReactNode }) {
  const { hostRef, stage } = useShadowStage(dark);
  return <div ref={hostRef}>{stage && createPortal(children(stage.shadow), stage.mount)}</div>;
}

/** Reports whether a role="dialog" actually lives inside the shadow root. */
function RootNodeAssertion({ shadow }: { shadow: ShadowRoot }) {
  const [result, setResult] = useState<"pending" | "pass" | "fail">("pending");
  useEffect(() => {
    const check = () => {
      const dialog = shadow.querySelector('[role="dialog"]');
      if (!dialog) return;
      setResult(dialog.getRootNode() === shadow ? "pass" : "fail");
    };
    const raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [shadow]);
  return (
    <p
      data-testid="rootnode-assertion"
      data-result={result}
      style={{ margin: "0 0 16px", color: colors.muted, fontSize: typography.size.sm }}
    >
      {result === "pass"
        ? "The dialog opened inside this embed."
        : result === "fail"
          ? "The dialog opened outside this embed."
          : "Opening the dialog…"}
    </p>
  );
}

// A test harness, not a component: hidden from the sidebar ("!dev") but still in the story
// index, so the a11y sweep keeps checking blackchalk inside a shadow root.
const meta: Meta = {
  title: "Embed/ShadowRoot",
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj;

/**
 * A hand-drawn focus halo rendered inside the shadow root. `visible` is pinned true so
 * the rough.js halo is unconditionally painted — proving it draws across the shadow
 * boundary (finding G) for the vision-judge — alongside a CSS-mode (`.sketch-kb-focus`)
 * button that exercises the `:focus-visible` reveal inside the shadow root.
 */
export const FocusHaloInShadowRoot: Story = {
  render: (_args, { globals }) => (
    <ShadowStage dark={globals.theme === "dark"}>
      {() => (
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <span style={{ position: "relative", display: "inline-flex" }}>
            <SketchFocusHalo visible overhang={4} />
            <SketchButton>Share board</SketchButton>
          </span>
          <span className="sketch-kb-focus" style={{ position: "relative", display: "inline-flex" }}>
            <SketchFocusHalo overhang={4} />
            <SketchButton>Copy link</SketchButton>
          </span>
        </div>
      )}
    </ShadowStage>
  ),
};

/**
 * A modal portalled INTO the shadow root via `container={shadowRoot}` (BC-1). It stays
 * within the embed's adopted stylesheet scope (BC-2) and self-asserts its root node.
 */
function ShadowModalDemo({ shadow }: { shadow: ShadowRoot }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <RootNodeAssertion shadow={shadow} />
      <SketchButton onClick={() => setOpen(true)}>Share board</SketchButton>
      <SketchModal
        open={open}
        onOpenChange={setOpen}
        container={shadow as unknown as Element}
        title="Share this board"
      >
        <p style={{ marginTop: 0 }}>
          Anyone with the link can view and comment.
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <SketchButton variant="primary" onClick={() => setOpen(false)}>
            Copy link
          </SketchButton>
        </div>
      </SketchModal>
    </>
  );
}

export const OverlayInShadowRoot: Story = {
  render: (_args, { globals }) => (
    <ShadowStage dark={globals.theme === "dark"}>
      {(shadow) => <ShadowModalDemo shadow={shadow} />}
    </ShadowStage>
  ),
};
