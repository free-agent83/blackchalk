import type { Meta, StoryObj } from "@storybook/react";
import { SketchDivider } from "./SketchDivider";
import { SketchVerticalDivider } from "./SketchVerticalDivider";

const meta: Meta<typeof SketchDivider> = {
  title: "Primitives/Dividers (de-wire target)",
  component: SketchDivider,
};
export default meta;

type Story = StoryObj<typeof SketchDivider>;

export const Horizontal: Story = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <p style={{ margin: "0 0 8px" }}>Above</p>
      <SketchDivider />
      <p style={{ margin: "8px 0 0" }}>Below</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", height: 40, gap: 4 }}>
      <span>Left</span>
      <SketchVerticalDivider />
      <span>Right</span>
    </div>
  ),
};
