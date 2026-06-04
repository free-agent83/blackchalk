import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchToggle } from "./SketchToggle";

const meta: Meta<typeof SketchToggle> = {
  title: "Primitives/SketchToggle",
  component: SketchToggle,
};
export default meta;

type Story = StoryObj<typeof SketchToggle>;

export const Off: Story = {
  args: { checked: false, "aria-label": "Toggle" },
};

export const On: Story = {
  args: { checked: true, "aria-label": "Toggle" },
};

export const WithLabel: Story = {
  args: { checked: true, label: "Enable notifications" },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true, label: "Locked setting" },
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <SketchToggle checked={checked} onChange={setChecked} label="Dark mode" />;
  },
};
