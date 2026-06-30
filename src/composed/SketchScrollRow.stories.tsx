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
            {/* whiteSpace:nowrap keeps every card a single line so the row is a
                uniform height — otherwise two-digit labels wrap and the taller
                cards make the scroll region (and its focus halo) overhang the
                shorter ones. */}
            <SketchCard style={{ width: 120, padding: 24, textAlign: "center", whiteSpace: "nowrap" }}>
              Card {i + 1}
            </SketchCard>
          </div>
        ))}
      </SketchScrollRow>
    </div>
  ),
};
