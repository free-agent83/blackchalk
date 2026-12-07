import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchScrollArea } from "./SketchScrollArea";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchScrollArea> = {
  title: "Composed/SketchScrollArea",
  component: SketchScrollArea,
};
export default meta;
type Story = StoryObj<typeof SketchScrollArea>;

const rows = Array.from({ length: 20 }, (_, i) => `Entry ${i + 1}: the nightly export finished`);

export const Vertical: Story = {
  render: () => (
    <SketchScrollArea aria-label="Activity log" style={{ maxWidth: 360, height: 220 }}>
      {rows.map((row) => (
        <SketchText key={row} variant="body">
          {row}
        </SketchText>
      ))}
    </SketchScrollArea>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <SketchScrollArea orientation="horizontal" aria-label="Months" style={{ maxWidth: 360 }}>
      <div style={{ display: "flex", gap: space[4], width: "max-content" }}>
        {["January", "February", "March", "April", "May", "June", "July", "August"].map((month) => (
          <SketchText key={month} variant="heading">
            {month}
          </SketchText>
        ))}
      </div>
    </SketchScrollArea>
  ),
};

export const Both: Story = {
  render: () => (
    <SketchScrollArea orientation="both" aria-label="Wide log" style={{ maxWidth: 320, maxHeight: 200 }}>
      <div style={{ width: 640 }}>
        {rows.map((row) => (
          <SketchText key={row} variant="body" style={{ whiteSpace: "nowrap" }}>
            {row}, with every file checked against the one before
          </SketchText>
        ))}
      </div>
    </SketchScrollArea>
  ),
};
