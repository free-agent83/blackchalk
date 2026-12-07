import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { SketchPaper } from "./SketchPaper";
import { SketchOutline } from "./SketchOutline";
import { SketchText } from "./SketchText";
import { colors, space } from "../tokens";

// Storybook's canvas is itself dotted paper, so the sheet would vanish into it. These stories
// turn the canvas grid off (`sketchPaper: false`): the plain area is the page, the dotted
// sheet is SketchPaper, drawn with an outline so its edge shows, and with the dots one step
// stronger than the default so they can be seen at a glance.
const meta: Meta<typeof SketchPaper> = {
  title: "Primitives/SketchPaper",
  component: SketchPaper,
  parameters: { sketchPaper: false },
};
export default meta;

type Story = StoryObj<typeof SketchPaper>;

const dots = { "--sketch-grid-dot": colors.border } as CSSProperties;

export const Default: Story = {
  render: () => (
    <SketchOutline style={{ width: 480, height: 320, padding: space[1] }}>
      <SketchPaper style={{ ...dots, padding: space[6], boxSizing: "border-box" }}>
        <SketchText variant="heading" as="h3">
          Untitled board
        </SketchText>
        <SketchText>Drop a screen here, or start sketching from a blank page.</SketchText>
      </SketchPaper>
    </SketchOutline>
  ),
};

export const Empty: Story = {
  render: () => (
    <SketchOutline style={{ width: 480, height: 240, padding: space[1] }}>
      <SketchPaper style={dots} />
    </SketchOutline>
  ),
};
