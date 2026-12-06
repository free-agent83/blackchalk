import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchRadioGroup } from "./SketchRadioGroup";
import { space } from "../tokens";
import { SketchFormField } from "./SketchFormField";

const meta: Meta<typeof SketchRadioGroup> = {
  title: "Composed/SketchRadioGroup",
  component: SketchRadioGroup,
};
export default meta;
type Story = StoryObj<typeof SketchRadioGroup>;

const options = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Team", value: "team" },
];

export const Vertical: Story = {
  render: () => {
    const Demo = () => {
      const [v, setV] = useState("free");
      return <SketchRadioGroup name="plan" options={options} value={v} onValueChange={setV} />;
    };
    return <Demo />;
  },
};

export const Horizontal: Story = {
  render: () => {
    const Demo = () => {
      const [v, setV] = useState("pro");
      return <SketchRadioGroup name="plan2" options={options} value={v} onValueChange={setV} orientation="horizontal" />;
    };
    return <Demo />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[8] }}>
      <SketchRadioGroup name="s-sm" size="sm" options={options} defaultValue="free" />
      <SketchRadioGroup name="s-md" size="md" options={options} defaultValue="free" />
      <SketchRadioGroup name="s-lg" size="lg" options={options} defaultValue="free" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => <SketchRadioGroup name="plan-invalid" options={options} invalid aria-label="Plan" />,
};

export const WithForm: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchFormField label="Plan" description="You can change it later." error="Choose a plan">
        <SketchRadioGroup name="plan-form" options={options} />
      </SketchFormField>
    </div>
  ),
};
