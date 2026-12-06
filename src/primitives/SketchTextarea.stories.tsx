import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTextarea } from "./SketchTextarea";
import { space } from "../tokens";

const meta: Meta<typeof SketchTextarea> = {
  title: "Primitives/SketchTextarea",
  component: SketchTextarea,
};
export default meta;

type Story = StoryObj<typeof SketchTextarea>;

export const Default: Story = {
  args: { placeholder: "Write your message…" },
};

export const WithValue: Story = {
  args: { defaultValue: "The quick brown fox jumps over the lazy dog.", rows: 4, "aria-label": "Message" },
};

export const Disabled: Story = {
  args: { defaultValue: "Read only content", disabled: true, "aria-label": "Read only field" },
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 320 }}>
        <SketchTextarea value={value} placeholder="Notes" rows={5} onValueChange={setValue} aria-label="Notes" />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4], width: 320 }}>
      <SketchTextarea size="sm" rows={2} placeholder="Small" />
      <SketchTextarea size="md" rows={2} placeholder="Medium" />
      <SketchTextarea size="lg" rows={2} placeholder="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchTextarea invalid defaultValue="Too short" rows={3} aria-label="Bio" />
    </div>
  ),
};
