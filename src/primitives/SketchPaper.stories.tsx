import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPaper } from "./SketchPaper";
import { space } from "../tokens";

const meta: Meta<typeof SketchPaper> = {
  title: "Primitives/SketchPaper",
  component: SketchPaper,
};
export default meta;

type Story = StoryObj<typeof SketchPaper>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 480, height: 320 }}>
      <SketchPaper>
        <div style={{ padding: space[6], fontFamily: "inherit" }}>
          <h3 style={{ marginTop: 0 }}>Dotted-grid paper</h3>
          <p>Content sits on top of the hand-drawn paper texture.</p>
        </div>
      </SketchPaper>
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div style={{ width: 480, height: 240 }}>
      <SketchPaper />
    </div>
  ),
};
