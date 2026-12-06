import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { SketchFrame } from "./SketchFrame";
import { SketchText } from "../primitives/SketchText";
import { SketchButton } from "../primitives/SketchButton";
import { space } from "../tokens";

const meta: Meta<typeof SketchFrame> = {
  title: "Layout/SketchFrame",
  component: SketchFrame,
};
export default meta;

type Story = StoryObj<typeof SketchFrame>;

// The canvas pads the story by 40px each side, so the frame takes the rest of the viewport.
export const Default: Story = {
  render: () => (
    <SketchFrame style={{ "--sketch-frame-height": "calc(100dvh - 80px)" } as CSSProperties}>
      <div style={{ padding: space[8], display: "flex", flexDirection: "column", gap: space[3], alignItems: "flex-start" }}>
        <SketchText variant="display" as="h1">Good morning, Sam</SketchText>
        <SketchText variant="lead">You have 3 tasks due today and a review at 2pm.</SketchText>
        <SketchButton>Open today's tasks</SketchButton>
      </div>
    </SketchFrame>
  ),
};
