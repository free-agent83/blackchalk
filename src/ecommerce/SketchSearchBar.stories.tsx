import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSearchBar } from "./SketchSearchBar";

const meta: Meta<typeof SketchSearchBar> = {
  title: "Ecommerce/SketchSearchBar",
  component: SketchSearchBar,
};
export default meta;

type Story = StoryObj<typeof SketchSearchBar>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchSearchBar placeholder="Search products..." />
    </div>
  ),
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 360 }}>
        <SketchSearchBar
          value={value}
          placeholder="Search products..."
          onChange={setValue}
        />
      </div>
    );
  },
};
