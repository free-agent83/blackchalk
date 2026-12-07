import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchCardGrid } from "./SketchCardGrid";
import { SketchCard } from "../primitives";
import { space, typography } from "../tokens";

const meta: Meta<typeof SketchCardGrid> = {
  title: "Patterns/SketchCardGrid",
  component: SketchCardGrid,
};
export default meta;

type Story = StoryObj<typeof SketchCardGrid>;

const METRICS = [
  ["Active users", "1,284"],
  ["New sign-ups", "96"],
  ["Open issues", "37"],
  ["Avg. response", "2.4 h"],
  ["Uptime", "99.9%"],
  ["Storage used", "64 GB"],
  ["API calls", "412k"],
  ["Paid seats", "58"],
];

const cards = (n: number) =>
  METRICS.slice(0, n).map(([label, value]) => (
    <SketchCard key={label} block style={{ padding: space[6] }}>
      <div style={{ fontWeight: 700, marginBottom: space[2] }}>{label}</div>
      <div style={{ fontSize: typography.size["3xl"] }}>{value}</div>
    </SketchCard>
  ));

export const Default: Story = {
  render: () => <SketchCardGrid>{cards(6)}</SketchCardGrid>,
};

export const FourColumns: Story = {
  render: () => <SketchCardGrid columns={4}>{cards(8)}</SketchCardGrid>,
};
