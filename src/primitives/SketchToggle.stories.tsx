import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchToggle } from "./SketchToggle";
import { space } from "../tokens";

const meta: Meta<typeof SketchToggle> = {
  title: "Primitives/SketchToggle",
  component: SketchToggle,
};
export default meta;

type Story = StoryObj<typeof SketchToggle>;

export const Off: Story = {
  args: { defaultChecked: false, "aria-label": "Toggle" },
};

export const On: Story = {
  args: { defaultChecked: true, "aria-label": "Toggle" },
};

export const WithLabel: Story = {
  args: { defaultChecked: true, label: "Enable notifications" },
};

export const Disabled: Story = {
  args: { defaultChecked: true, disabled: true, label: "Locked setting" },
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <SketchToggle checked={checked} onCheckedChange={setChecked} label="Dark mode" />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4] }}>
      <SketchToggle size="sm" defaultChecked label="Small" />
      <SketchToggle size="md" defaultChecked label="Medium" />
      <SketchToggle size="lg" defaultChecked label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  args: { invalid: true, label: "Required setting" },
};
