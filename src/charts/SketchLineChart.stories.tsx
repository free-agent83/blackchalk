import type { Meta, StoryObj } from "@storybook/react";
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
  render: () => <SketchLineChart data={data} width={600} height={360} />,
};

export const Area: Story = {
  render: () => <SketchLineChart data={data} area />,
};
