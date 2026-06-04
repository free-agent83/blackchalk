import type { Meta, StoryObj } from "@storybook/react";
import { SketchProgress } from "./SketchProgress";

const meta: Meta<typeof SketchProgress> = {
  title: "Primitives/SketchProgress",
  component: SketchProgress,
};
export default meta;

type Story = StoryObj<typeof SketchProgress>;

export const Default: Story = {
  args: { value: 60, width: 320 },
};

export const Percentage: Story = {
  args: { value: 42, percentage: true, width: 320 },
};

export const Empty: Story = {
  args: { value: 0, percentage: true, width: 320 },
};

export const Full: Story = {
  args: { value: 100, percentage: true, width: 320 },
};
