import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchRangeSlider } from "./SketchRangeSlider";
import { space } from "../tokens";

const meta: Meta<typeof SketchRangeSlider> = {
  title: "Primitives/SketchRangeSlider",
  component: SketchRangeSlider,
};
export default meta;

type Story = StoryObj<typeof SketchRangeSlider>;

export const Default: Story = {
  args: { value: [25, 75], min: 0, max: 100 },
  render: (args) => (
    <div style={{ width: 320 }}>
      <SketchRangeSlider {...args} />
    </div>
  ),
};

export const CustomRange: Story = {
  args: { value: [3, 7], min: 0, max: 10 },
  render: (args) => (
    <div style={{ width: 320 }}>
      <SketchRangeSlider {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<[number, number]>([20, 60]);
    return (
      <div style={{ width: 320 }}>
        <SketchRangeSlider value={value} min={0} max={100} onChange={setValue} />
        <p style={{ fontFamily: "inherit", marginTop: space[2] }}>
          Range: {value[0]} – {value[1]}
        </p>
      </div>
    );
  },
};
