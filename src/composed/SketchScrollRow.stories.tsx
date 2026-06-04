import type { Meta, StoryObj } from "@storybook/react";
import { SketchScrollRow } from "./SketchScrollRow";
import { SketchCard } from "../primitives";

const meta: Meta<typeof SketchScrollRow> = {
  title: "Composed/SketchScrollRow",
  component: SketchScrollRow,
};
export default meta;

type Story = StoryObj<typeof SketchScrollRow>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <SketchScrollRow>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ marginRight: 12 }}>
            <SketchCard style={{ width: 120, padding: 24, textAlign: "center" }}>
              Card {i + 1}
            </SketchCard>
          </div>
        ))}
      </SketchScrollRow>
    </div>
  ),
};
