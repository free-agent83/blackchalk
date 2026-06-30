import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchSelect } from "./SketchSelect";

const meta: Meta<typeof SketchSelect> = {
  title: "Primitives/SketchSelect",
  component: SketchSelect,
};
export default meta;

type Story = StoryObj<typeof SketchSelect>;

const options = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
];

export const Default: Story = {
  args: { options, selected: "apple", "aria-label": "Fruit" },
  render: (args) => (
    <div style={{ width: 240 }}>
      <SketchSelect {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { options, selected: "banana", disabled: true, "aria-label": "Fruit" },
  render: (args) => (
    <div style={{ width: 240 }}>
      <SketchSelect {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [selected, setSelected] = useState("cherry");
    return (
      <div style={{ width: 240 }}>
        <SketchSelect options={options} selected={selected} onChange={setSelected} aria-label="Fruit" />
      </div>
    );
  },
};
