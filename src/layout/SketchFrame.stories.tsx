import type { Meta, StoryObj } from "@storybook/react";
import { SketchFrame } from "./SketchFrame";

const meta: Meta<typeof SketchFrame> = {
  title: "Layout/SketchFrame",
  component: SketchFrame,
};
export default meta;

type Story = StoryObj<typeof SketchFrame>;

export const Default: Story = {
  render: () => (
    <SketchFrame>
      <div style={{ padding: 32 }}>
        <h1 style={{ marginTop: 0 }}>Framed App</h1>
        <p>
          SketchFrame centres an app inside a hand-drawn card that fills the
          viewport, giving the whole screen a paper-on-desk feel.
        </p>
      </div>
    </SketchFrame>
  ),
};
