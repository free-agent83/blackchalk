import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchRadioGroup } from "./SketchRadioGroup";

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
      return <SketchRadioGroup name="plan" options={options} value={v} onChange={setV} />;
    };
    return <Demo />;
  },
};

export const Horizontal: Story = {
  render: () => {
    const Demo = () => {
      const [v, setV] = useState("pro");
      return <SketchRadioGroup name="plan2" options={options} value={v} onChange={setV} orientation="horizontal" />;
    };
    return <Demo />;
  },
};
