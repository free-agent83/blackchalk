import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSortSelect } from "./SketchSortSelect";

const meta: Meta<typeof SketchSortSelect> = {
  title: "Composed/SketchSortSelect",
  component: SketchSortSelect,
};
export default meta;

type Story = StoryObj<typeof SketchSortSelect>;

const options = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Date created" },
  { value: "name", label: "Name (A to Z)" },
  { value: "owner", label: "Owner" },
  { value: "size", label: "Size" },
];

export const Default: Story = {
  args: {
    options,
    selected: "updated",
  },
};

export const Interactive: Story = {
  render: () => {
    const [selected, setSelected] = useState("updated");
    return (
      <SketchSortSelect
        options={options}
        selected={selected}
        onChange={setSelected}
      />
    );
  },
};
