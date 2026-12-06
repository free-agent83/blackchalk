import type { Meta, StoryObj } from "@storybook/react";
import { SketchAvatar } from "./SketchAvatar";
import { space } from "../tokens";

const meta: Meta<typeof SketchAvatar> = {
  title: "Composed/SketchAvatar",
  component: SketchAvatar,
};
export default meta;

type Story = StoryObj<typeof SketchAvatar>;

export const Default: Story = {
  render: () => <SketchAvatar initials="AL" />,
};

export const Large: Story = {
  render: () => <SketchAvatar initials="GH" size={64} />,
};

export const Group: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[2] }}>
      <SketchAvatar initials="AL" />
      <SketchAvatar initials="AT" />
      <SketchAvatar initials="GH" />
    </div>
  ),
};
