import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchBarChart } from "./SketchBarChart";

const meta: Meta<typeof SketchBarChart> = {
  title: "Charts/SketchBarChart",
  component: SketchBarChart,
};
export default meta;

type Story = StoryObj<typeof SketchBarChart>;

const data = [
  { label: "Jan", value: 42 },
  { label: "Feb", value: 68 },
  { label: "Mar", value: 31 },
  { label: "Apr", value: 90 },
  { label: "May", value: 55 },
];

export const Default: Story = {
  render: () => <SketchBarChart data={data} />,
};

export const Large: Story = {
  render: () => <SketchBarChart data={data} height={360} />,
};

/** Tab to a bar, or hover it, for its value. The chart is named and summarised for screen readers. */
export const WithTooltip: Story = {
  render: () => <SketchBarChart data={data} aria-label="Visits per month" formatValue={(n) => (n === 0 ? "0" : `${n}k`)} />,
};

export const NoTooltip: Story = {
  render: () => <SketchBarChart data={data} tooltip={false} aria-label="Visits per month" />,
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
  label,
  value: 20 + ((i * 37) % 60),
}));

/** Squeezed to a phone's width, labels that would collide are thinned to every 2nd or 3rd. */
export const Narrow: Story = {
  render: () => (
    <div style={{ width: 300 }}>
      <SketchBarChart data={months} aria-label="Visits per month" />
    </div>
  ),
};
