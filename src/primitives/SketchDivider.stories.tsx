import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchDivider } from "./SketchDivider";
import { SketchVerticalDivider } from "./SketchVerticalDivider";
import { space } from "../tokens";

const meta: Meta<typeof SketchDivider> = {
  title: "Primitives/Dividers (de-wire target)",
  component: SketchDivider,
};
export default meta;

type Story = StoryObj<typeof SketchDivider>;

export const Horizontal: Story = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <p style={{ margin: `0 0 ${space[2]}` }}>Above</p>
      <SketchDivider />
      <p style={{ margin: `${space[2]} 0 0` }}>Below</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", height: 40, gap: space[1] }}>
      <span>Left</span>
      <SketchVerticalDivider />
      <span>Right</span>
    </div>
  ),
};
