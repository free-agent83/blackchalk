import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";
import pkg from "../package.json";
// Storybook's own interface is chrome too: Inter, as on the story pages and blackchalk.design.
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";

// Follow the viewer's OS colour scheme for the manager shell (Storybook's default
// behaviour — don't hard-pin it) while branding the sidebar with the current version.
const prefersDark =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

addons.setConfig({
  // Storybook's single-key shortcuts (F for full screen, S for sidebar…) fire from keys the
  // stories pass on, such as a select's type-to-find on a focused button, and threw the
  // workshop into full screen mid-review. The stories are full of keyboard behaviour; off.
  enableShortcuts: false,
  theme: create({
    base: prefersDark ? "dark" : "light",
    brandTitle: `blackchalk · v${pkg.version}`,
    brandUrl: "https://blackchalk.design",
    brandTarget: "_blank",
    fontBase: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  }),
});
