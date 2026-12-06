import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchRangeSlider } from "./SketchRangeSlider";
import { space } from "../tokens";

const meta: Meta<typeof SketchRangeSlider> = {
  title: "Primitives/SketchRangeSlider",
  component: SketchRangeSlider,
};
export default meta;

type Story = StoryObj<typeof SketchRangeSlider>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 320 } as const;

export const Default: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeSlider defaultValue={[20, 80]} aria-label="Price" />
    </div>
  ),
};

export const CustomRange: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeSlider defaultValue={[2, 7]} min={0} max={10} aria-label="Rating" />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<[number, number]>([25, 75]);
    return (
      <div style={{ width: 320 }}>
        <SketchRangeSlider value={value} onValueChange={setValue} aria-label="Price" />
        <p style={{ fontFamily: "inherit", marginTop: space[2] }}>
          {value[0]} – {value[1]}
        </p>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeSlider defaultValue={[30, 60]} disabled aria-label="Price" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchRangeSlider size="sm" defaultValue={[20, 60]} aria-label="Small" />
      <SketchRangeSlider size="md" defaultValue={[20, 60]} aria-label="Medium" />
      <SketchRangeSlider size="lg" defaultValue={[20, 60]} aria-label="Large" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchRangeSlider defaultValue={[20, 80]} aria-label="Price" />
    </div>
  ),
};
