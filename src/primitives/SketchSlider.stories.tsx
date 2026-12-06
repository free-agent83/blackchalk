import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchSlider } from "./SketchSlider";
import { space } from "../tokens";

const meta: Meta<typeof SketchSlider> = {
  title: "Primitives/SketchSlider",
  component: SketchSlider,
};
export default meta;

type Story = StoryObj<typeof SketchSlider>;

export const Default: Story = {
  args: { value: 50, min: 0, max: 100, "aria-label": "Volume" },
  render: (args) => (
    <div style={{ width: 320 }}>
      <SketchSlider {...args} />
    </div>
  ),
};

export const CustomRange: Story = {
  args: { value: 7, min: 0, max: 10, "aria-label": "Rating" },
  render: (args) => (
    <div style={{ width: 320 }}>
      <SketchSlider {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState(30);
    return (
      <div style={{ width: 320 }}>
        <SketchSlider value={value} min={0} max={100} onChange={setValue} aria-label="Volume" />
        <p style={{ fontFamily: "inherit", marginTop: space[2] }}>Value: {value}</p>
      </div>
    );
  },
};
