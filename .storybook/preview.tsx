import { useEffect } from "react";
import type { Preview, Decorator } from "@storybook/react-vite";
import "../src/styles/sketch.css";
// Opt into the bundled default face (Caveat) so stories show the intended look.
import "../src/styles/fonts.css";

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
  return (
    <div
      data-theme={dark ? "dark" : undefined}
      className="sketch-paper"
      style={{ minHeight: "100vh", padding: 40 }}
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
