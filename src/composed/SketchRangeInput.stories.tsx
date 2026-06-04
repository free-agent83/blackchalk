import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchRangeInput } from "./SketchRangeInput";

const meta: Meta<typeof SketchRangeInput> = {
  title: "Composed/SketchRangeInput",
  component: SketchRangeInput,
};
export default meta;

type Story = StoryObj<typeof SketchRangeInput>;

export const Default: Story = {
  render: () => {
    const Wrapper = () => {
      const [min, setMin] = useState("");
      const [max, setMax] = useState("");
      return (
        <div style={{ width: 320 }}>
          <SketchRangeInput
            min={min}
            max={max}
            onMinChange={setMin}
            onMaxChange={setMax}
          />
        </div>
      );
    };
    return <Wrapper />;
  },
};

export const WithUnit: Story = {
  render: () => {
    const Wrapper = () => {
      const [min, setMin] = useState("100");
      const [max, setMax] = useState("500");
      return (
        <div style={{ width: 320 }}>
          <SketchRangeInput
            min={min}
            max={max}
            unit="kg"
            onMinChange={setMin}
            onMaxChange={setMax}
          />
        </div>
      );
    };
    return <Wrapper />;
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <SketchRangeInput min="10" max="90" disabled />
    </div>
  ),
};
