import type { Meta, StoryObj } from "@storybook/react-vite";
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

export const Indeterminate: Story = {
  render: () => <SketchProgress value={null} aria-label="Working" />,
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 320 }}>
      <SketchProgress value={30} size="sm" aria-label="Small" />
      <SketchProgress value={55} size="md" aria-label="Medium" />
      <SketchProgress value={80} size="lg" percentage aria-label="Large" />
    </div>
  ),
};
