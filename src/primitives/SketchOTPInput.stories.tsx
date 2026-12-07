import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchOTPInput } from "./SketchOTPInput";
import { SketchText } from "./SketchText";
import { SketchFormField } from "../composed";
import { space } from "../tokens";

const meta: Meta<typeof SketchOTPInput> = {
  title: "Primitives/SketchOTPInput",
  component: SketchOTPInput,
};
export default meta;

type Story = StoryObj<typeof SketchOTPInput>;

const col = { display: "flex", flexDirection: "column", gap: space[4], alignItems: "flex-start" } as const;

export const Default: Story = {
  render: () => <SketchOTPInput aria-label="One-time code" />,
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("42");
    const [done, setDone] = useState("");
    return (
      <div style={col}>
        <SketchOTPInput
          aria-label="Backup code"
          length={4}
          charset="alphanumeric"
          value={value}
          onValueChange={setValue}
          onComplete={setDone}
        />
        <SketchText variant="caption">{done ? `Code entered: ${done}` : "Enter the 4-character backup code"}</SketchText>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchOTPInput size="sm" aria-label="Small code" defaultValue="123" />
      <SketchOTPInput size="md" aria-label="Medium code" defaultValue="123" />
      <SketchOTPInput size="lg" aria-label="Large code" defaultValue="123" />
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Verification code" error="That code has expired">
        <SketchOTPInput defaultValue="918273" />
      </SketchFormField>
      <SketchOTPInput aria-label="Locked code" disabled />
    </div>
  ),
};
