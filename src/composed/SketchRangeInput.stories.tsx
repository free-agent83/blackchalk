import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchRangeInput, type SketchRangeInputValue } from "./SketchRangeInput";
import { space } from "../tokens";

const meta: Meta<typeof SketchRangeInput> = {
  title: "Composed/SketchRangeInput",
  component: SketchRangeInput,
};
export default meta;

type Story = StoryObj<typeof SketchRangeInput>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 340 } as const;

export const Default: Story = {
  render: () => {
    const [v, setV] = useState<SketchRangeInputValue>(["", ""]);
    return (
      <div style={{ width: 320 }}>
        <SketchRangeInput value={v} onValueChange={setV} aria-label="Price" />
      </div>
    );
  },
};

export const WithUnit: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeInput defaultValue={["10", "50"]} unit="GB" aria-label="Storage" />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeInput defaultValue={["10", "50"]} disabled aria-label="Storage" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchRangeInput size="sm" aria-label="Small" />
      <SketchRangeInput size="md" aria-label="Medium" />
      <SketchRangeInput size="lg" aria-label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchRangeInput invalid defaultValue={["90", "10"]} aria-label="Price" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchRangeInput defaultValue={["10", "50"]} unit="GB" aria-label="Storage" />
    </div>
  ),
};
