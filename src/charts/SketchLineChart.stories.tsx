import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchLineChart } from "./SketchLineChart";

const meta: Meta<typeof SketchLineChart> = {
  title: "Charts/SketchLineChart",
  component: SketchLineChart,
};
export default meta;

type Story = StoryObj<typeof SketchLineChart>;

const data = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 28 },
  { label: "Wed", value: 19 },
  { label: "Thu", value: 44 },
  { label: "Fri", value: 33 },
  { label: "Sat", value: 51 },
];

export const Default: Story = {
  render: () => <SketchLineChart data={data} />,
};

export const Large: Story = {
  render: () => <SketchLineChart data={data} height={360} />,
};

export const Area: Story = {
  render: () => <SketchLineChart data={data} area />,
};

/** An inline `data` array, re-created on every render, keeps the same hand-drawn line. */
export const InlineData: Story = {
  render: () => (
    <SketchLineChart
      aria-label="Signups per week"
      formatValue={(n) => `${n} signups`}
      data={[
        { label: "W1", value: 12 },
        { label: "W2", value: 19 },
        { label: "W3", value: 15 },
        { label: "W4", value: 27 },
      ]}
    />
  ),
};

const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, i) => ({
  label,
  value: 10 + ((i * 17) % 40),
}));

/** Squeezed to a phone's width, labels that would collide are thinned to every 2nd or 3rd. */
export const Narrow: Story = {
  render: () => (
    <div style={{ width: 300 }}>
      <SketchLineChart data={week} aria-label="Signups per weekday" />
    </div>
  ),
};
