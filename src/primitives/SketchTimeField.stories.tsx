import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTimeField } from "./SketchTimeField";
import { SketchText } from "./SketchText";
import { SketchFormField } from "../composed";
import { space } from "../tokens";

const meta: Meta<typeof SketchTimeField> = {
  title: "Primitives/SketchTimeField",
  component: SketchTimeField,
};
export default meta;

type Story = StoryObj<typeof SketchTimeField>;

const col = { display: "flex", flexDirection: "column", gap: space[4], alignItems: "flex-start" } as const;

export const Default: Story = {
  render: () => <SketchTimeField aria-label="Start time" />,
};

export const TwelveHour: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>("14:30");
    return (
      <div style={col}>
        <SketchTimeField aria-label="Reminder" hourCycle={12} minuteStep={5} value={value} onValueChange={setValue} />
        <SketchText variant="caption">{value ? `Reminder set for ${value}` : "No reminder set"}</SketchText>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchTimeField size="sm" aria-label="Small time" defaultValue="09:00" />
      <SketchTimeField size="md" aria-label="Medium time" defaultValue="09:00" />
      <SketchTimeField size="lg" aria-label="Large time" defaultValue="09:00" />
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Opens" error="Opening time is after closing time">
        <SketchTimeField defaultValue="23:00" />
      </SketchFormField>
      <SketchTimeField aria-label="Locked time" defaultValue="12:00" disabled />
    </div>
  ),
};
