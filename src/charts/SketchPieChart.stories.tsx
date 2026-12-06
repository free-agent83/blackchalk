import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPieChart } from "./SketchPieChart";

const meta: Meta<typeof SketchPieChart> = {
  title: "Charts/SketchPieChart",
  component: SketchPieChart,
};
export default meta;

type Story = StoryObj<typeof SketchPieChart>;

const data = [
  { label: "Direct", value: 40 },
  { label: "Search", value: 30 },
  { label: "Social", value: 20 },
  { label: "Email", value: 10 },
];

export const Default: Story = {
  render: () => <SketchPieChart data={data} />,
};

export const Large: Story = {
  render: () => <SketchPieChart data={data} maxWidth={480} />,
};

export const Donut: Story = {
  render: () => <SketchPieChart data={data} donut />,
};

export const WithoutLegend: Story = {
  render: () => <SketchPieChart data={data} legend={false} aria-label="Traffic sources" />,
};

export const DonutWithLegend: Story = {
  render: () => <SketchPieChart data={data} donut aria-label="Traffic sources" />,
};
