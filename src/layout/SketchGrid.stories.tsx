import type { Meta, StoryObj } from "@storybook/react";
import { SketchGrid } from "./SketchGrid";
import { SketchCard } from "../primitives";

const meta: Meta<typeof SketchGrid> = {
  title: "Layout/SketchGrid",
  component: SketchGrid,
};
export default meta;

type Story = StoryObj<typeof SketchGrid>;

const cells = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <SketchCard key={i} style={{ padding: 24, textAlign: "center" }}>
      Item {i + 1}
    </SketchCard>
  ));

export const Default: Story = {
  render: () => <SketchGrid>{cells(6)}</SketchGrid>,
};

export const FourColumns: Story = {
  render: () => (
    <SketchGrid columns={4} gap={24}>
      {cells(8)}
    </SketchGrid>
  ),
};
