import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchMetricTile } from "./SketchMetricTile";

const meta: Meta<typeof SketchMetricTile> = {
  title: "Composed/SketchMetricTile",
  component: SketchMetricTile,
};
export default meta;

type Story = StoryObj<typeof SketchMetricTile>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 260 }}>
      <SketchMetricTile label="Revenue" value="$24,500" delta="+12% vs last month" />
    </div>
  ),
};

export const WithSparkline: Story = {
  render: () => (
    <div style={{ width: 260 }}>
      <SketchMetricTile
        label="Active users"
        value="1,284"
        delta="+8% this week"
        data={[4, 8, 6, 10, 9, 14, 12, 18]}
      />
    </div>
  ),
};

export const Minimal: Story = {
  render: () => (
    <div style={{ width: 260 }}>
      <SketchMetricTile label="Orders" value="312" />
    </div>
  ),
};
