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
  render: () => <SketchStackedBarChart data={data} series={["New", "Expansion", "Renewals"]} aria-label="Revenue by quarter" />,
};

export const WithLegend: Story = {
  render: () => <SketchStackedBarChart data={data} series={["Subscriptions", "One-off", "Services"]} aria-label="Revenue by quarter" />,
};

/** The axis runs from 0 to the tallest column's total, with round values marked between. */
export const ReadAgainstTheAxis: Story = {
  render: () => (
    <SketchStackedBarChart
      data={[
        { label: "Mon", segments: [20, 30, 10] },
        { label: "Tue", segments: [40, 20, 20] },
        { label: "Wed", segments: [10, 10, 10] },
        { label: "Thu", segments: [60, 20, 20] },
      ]}
      series={["Web", "Mobile", "API"]}
      aria-label="Sign-ups by channel"
    />
  ),
};

/** Many columns in a narrow room: the labels are thinned rather than overlapping. */
export const Narrow: Story = {
  render: () => (
    <div style={{ width: 300 }}>
      <SketchStackedBarChart
        data={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map((label, i) => ({ label, segments: [5 + i, 8, 3 + (i % 3)] }))}
        series={["New", "Expansion", "Renewals"]}
        aria-label="Revenue by month"
      />
    </div>
  ),
};
