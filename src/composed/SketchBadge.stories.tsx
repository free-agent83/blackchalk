import type { Meta, StoryObj } from "@storybook/react";
import { SketchBadge } from "./SketchBadge";
import { space } from "../tokens";

const meta: Meta<typeof SketchBadge> = {
  title: "Composed/SketchBadge",
  component: SketchBadge,
};
export default meta;

type Story = StoryObj<typeof SketchBadge>;

export const Default: Story = {
  render: () => <SketchBadge>New</SketchBadge>,
};

export const Muted: Story = {
  render: () => <SketchBadge variant="muted">Archived</SketchBadge>,
};

export const Group: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[2] }}>
      <SketchBadge>Active</SketchBadge>
      <SketchBadge variant="muted">Draft</SketchBadge>
      <SketchBadge>Beta</SketchBadge>
    </div>
  ),
};
