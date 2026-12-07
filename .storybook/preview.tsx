import { useEffect } from "react";
import type { Preview, Decorator } from "@storybook/react-vite";
import "../src/styles/sketch.css";
// Opt into the bundled default face (Caveat) so stories show the intended look.
import "../src/styles/fonts.css";
// Inter for story chrome (labels, frames, headings): see src/_stories/chrome.tsx. A dev
// dependency, bundled into Storybook only; never part of the package.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";

const withSketchPaper: Decorator = (Story, ctx) => {
  const dark = ctx.globals.theme === "dark";
  // Mirror the toolbar theme onto the iframe's <html> as well as the wrapper below.
  // Portalled surfaces (modals, drawers, dialogs) mount on document.body — a sibling
  // of this wrapper, not a descendant — so they only inherit the theme via an ancestor
  // like <html>. This matches how SketchThemeToggle applies the global theme.
  useEffect(() => {
    const el = document.documentElement;
    if (dark) el.setAttribute("data-theme", "dark");
    else el.removeAttribute("data-theme");
    return () => el.removeAttribute("data-theme");
  }, [dark]);
  // `parameters.sketchPaper: false` drops the dotted grid (the SketchPaper stories, which
  // would otherwise sit paper on paper and show nothing).
  const paper = ctx.parameters.sketchPaper !== false;
  return (
    <div
      data-theme={dark ? "dark" : undefined}
      className={paper ? "sketch-paper" : undefined}
      style={{ minHeight: "100vh", padding: 40, ...(paper ? {} : { background: "var(--sketch-bg)", color: "var(--sketch-fg)" }) }}
    >
      <Story />
    </div>
  );
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [withSketchPaper],
  parameters: { layout: "fullscreen" },
  initialGlobals: { theme: "light" },
};

export default preview;
