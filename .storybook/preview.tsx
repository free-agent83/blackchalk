import type { Preview, Decorator } from "@storybook/react";
import "../src/styles/sketch.css";

const withSketchPaper: Decorator = (Story, ctx) => {
  const dark = ctx.globals.theme === "dark";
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
      defaultValue: "light",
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
};

export default preview;
