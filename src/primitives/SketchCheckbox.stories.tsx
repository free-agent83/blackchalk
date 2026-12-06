import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchCheckbox } from "./SketchCheckbox";
import { space } from "../tokens";
import { SketchFormField } from "../composed";

const meta: Meta<typeof SketchCheckbox> = {
  title: "Primitives/SketchCheckbox",
  component: SketchCheckbox,
};
export default meta;

type Story = StoryObj<typeof SketchCheckbox>;

export const Unchecked: Story = {
  args: { defaultChecked: false, label: "Subscribe to newsletter" },
};

export const Checked: Story = {
  args: { defaultChecked: true, label: "Subscribe to newsletter" },
};

export const Disabled: Story = {
  args: { defaultChecked: true, disabled: true, label: "Subscribe to newsletter" },
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <SketchCheckbox checked={checked} onCheckedChange={setChecked} label="Accept terms" />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[4], alignItems: "center" }}>
      <SketchCheckbox size="sm" defaultChecked label="Small" />
      <SketchCheckbox size="md" defaultChecked label="Medium" />
      <SketchCheckbox size="lg" defaultChecked label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  args: { invalid: true, label: "Accept terms" },
};

export const WithForm: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchFormField label="Terms" error="You must accept to continue">
        <SketchCheckbox name="terms" label="I accept the terms" />
      </SketchFormField>
    </div>
  ),
};
