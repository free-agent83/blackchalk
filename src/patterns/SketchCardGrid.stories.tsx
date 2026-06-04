import type { Meta, StoryObj } from "@storybook/react";
import { SketchCardGrid } from "./SketchCardGrid";
import { SketchCard } from "../primitives";

const meta: Meta<typeof SketchCardGrid> = {
  title: "Patterns/SketchCardGrid",
  component: SketchCardGrid,
};
export default meta;

type Story = StoryObj<typeof SketchCardGrid>;

const cards = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <SketchCard key={i} style={{ padding: 24 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Metric {i + 1}</div>
      <div style={{ fontSize: 28 }}>{(i + 1) * 137}</div>
    </SketchCard>
  ));

export const Default: Story = {
  render: () => <SketchCardGrid>{cards(6)}</SketchCardGrid>,
};

export const FourColumns: Story = {
  render: () => <SketchCardGrid columns={4}>{cards(8)}</SketchCardGrid>,
};
