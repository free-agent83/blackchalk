import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchFrame } from "./SketchFrame";
import { space } from "../tokens";

const meta: Meta<typeof SketchFrame> = {
  title: "Layout/SketchFrame",
  component: SketchFrame,
};
export default meta;

type Story = StoryObj<typeof SketchFrame>;

export const Default: Story = {
  render: () => (
    <SketchFrame>
      <div style={{ padding: space[8] }}>
        <h1 style={{ marginTop: 0 }}>Framed App</h1>
        <p>
          SketchFrame centres an app inside a hand-drawn card that fills the
          viewport, giving the whole screen a paper-on-desk feel.
        </p>
      </div>
    </SketchFrame>
  ),
};
