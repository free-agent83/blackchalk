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
  args: { checked: false },
};

export const Checked: Story = {
  args: { checked: true },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true },
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <SketchCheckbox checked={checked} onChange={setChecked} />;
  },
};
