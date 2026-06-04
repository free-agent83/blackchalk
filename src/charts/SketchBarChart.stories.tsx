import type { Meta, StoryObj } from "@storybook/react";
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
  render: () => <SketchBarChart data={data} width={600} height={360} />,
};
