import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSpinner } from "./SketchSpinner";

const meta: Meta<typeof SketchSpinner> = {
  title: "Primitives/SketchSpinner",
  component: SketchSpinner,
};
export default meta;

type Story = StoryObj<typeof SketchSpinner>;

export const Default: Story = {
  args: { spinning: true, size: 56 },
};

export const Small: Story = {
  args: { spinning: true, size: 24 },
};

export const Large: Story = {
  args: { spinning: true, size: 96 },
};

export const Paused: Story = {
  args: { spinning: false, size: 56 },
};
