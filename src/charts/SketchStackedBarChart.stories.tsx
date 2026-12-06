import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchStackedBarChart } from "./SketchStackedBarChart";

const meta: Meta<typeof SketchStackedBarChart> = {
  title: "Charts/SketchStackedBarChart",
  component: SketchStackedBarChart,
};
export default meta;
type Story = StoryObj<typeof SketchStackedBarChart>;

const data = [
  { label: "Q1", segments: [12, 8, 5] },
  { label: "Q2", segments: [18, 10, 6] },
  { label: "Q3", segments: [9, 14, 7] },
  { label: "Q4", segments: [22, 11, 9] },
];

export const Default: Story = {
  render: () => <SketchStackedBarChart data={data} />,
};

export const WithLegend: Story = {
  render: () => <SketchStackedBarChart data={data} series={["Subscriptions", "One-off", "Services"]} aria-label="Revenue by quarter" />,
};
