import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSlider } from "./SketchSlider";
import { space } from "../tokens";

const meta: Meta<typeof SketchSlider> = {
  title: "Primitives/SketchSlider",
  component: SketchSlider,
};
export default meta;

type Story = StoryObj<typeof SketchSlider>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 320 } as const;

export const Default: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchSlider defaultValue={50} aria-label="Volume" />
    </div>
  ),
};

export const Stepped: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchSlider defaultValue={7} min={0} max={10} step={1} aria-label="Rating" />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState(30);
    return (
      <div style={{ width: 320 }}>
        <SketchSlider value={value} onValueChange={setValue} aria-label="Volume" />
        <p style={{ fontFamily: "inherit", marginTop: space[2] }}>Volume: {value}%</p>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchSlider defaultValue={40} disabled aria-label="Volume" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchSlider size="sm" defaultValue={30} aria-label="Small" />
      <SketchSlider size="md" defaultValue={50} aria-label="Medium" />
      <SketchSlider size="lg" defaultValue={70} aria-label="Large" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchSlider defaultValue={50} aria-label="Volume" />
    </div>
  ),
};
