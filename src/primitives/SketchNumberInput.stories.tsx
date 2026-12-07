import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchNumberInput } from "./SketchNumberInput";
import { SketchFormField } from "../composed";
import { space } from "../tokens";

const meta: Meta<typeof SketchNumberInput> = {
  title: "Primitives/SketchNumberInput",
  component: SketchNumberInput,
};
export default meta;

type Story = StoryObj<typeof SketchNumberInput>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 220 } as const;

export const Default: Story = {
  render: () => (
    <div style={col}>
      <SketchNumberInput aria-label="Seats" defaultValue={3} min={1} max={20} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<number | null>(0.5);
    return (
      <div style={col}>
        <SketchNumberInput aria-label="Hours" value={value} onValueChange={setValue} step={0.25} min={0} />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchNumberInput size="sm" aria-label="Small" defaultValue={12} />
      <SketchNumberInput size="md" aria-label="Medium" defaultValue={12} />
      <SketchNumberInput size="lg" aria-label="Large" defaultValue={12} />
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Seats" error="Your plan allows 20">
        <SketchNumberInput defaultValue={24} />
      </SketchFormField>
      <SketchNumberInput aria-label="Locked" defaultValue={5} disabled />
    </div>
  ),
};
