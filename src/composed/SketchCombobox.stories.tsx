import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchCombobox } from "./SketchCombobox";

const meta: Meta<typeof SketchCombobox> = {
  title: "Composed/SketchCombobox",
  component: SketchCombobox,
};
export default meta;
type Story = StoryObj<typeof SketchCombobox>;

const options = [
  { label: "Apple", value: "apple" },
  { label: "Apricot", value: "apricot" },
  { label: "Banana", value: "banana" },
  { label: "Blackberry", value: "blackberry" },
  { label: "Cherry", value: "cherry" },
  { label: "Grapefruit", value: "grapefruit" },
];

export const Default: Story = {
  render: () => {
    const Demo = () => {
      const [v, setV] = useState("");
      return (
        <div style={{ width: 280 }}>
          <SketchCombobox options={options} value={v} onChange={setV} placeholder="Search fruit…" />
        </div>
      );
    };
    return <Demo />;
  },
};
