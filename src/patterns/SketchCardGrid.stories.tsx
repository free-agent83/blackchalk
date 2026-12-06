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

const cards = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <SketchCard key={i} style={{ padding: space[6] }}>
      <div style={{ fontWeight: 700, marginBottom: space[2] }}>Metric {i + 1}</div>
      <div style={{ fontSize: typography.size["3xl"] }}>{(i + 1) * 137}</div>
    </SketchCard>
  ));

export const Default: Story = {
  render: () => <SketchCardGrid>{cards(6)}</SketchCardGrid>,
};

export const FourColumns: Story = {
  render: () => <SketchCardGrid columns={4}>{cards(8)}</SketchCardGrid>,
};
