import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchCheckbox } from "./SketchCheckbox";

const meta: Meta<typeof SketchCheckbox> = {
  title: "Primitives/SketchCheckbox",
  component: SketchCheckbox,
};
export default meta;

type Story = StoryObj<typeof SketchCheckbox>;

export const Unchecked: Story = {
  args: { checked: false, label: "Subscribe to newsletter" },
};

export const Checked: Story = {
  args: { checked: true, label: "Subscribe to newsletter" },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true, label: "Subscribe to newsletter" },
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <SketchCheckbox checked={checked} onChange={setChecked} label="Accept terms" />;
  },
};
