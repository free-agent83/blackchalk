import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSortSelect } from "./SketchSortSelect";

const meta: Meta<typeof SketchSortSelect> = {
  title: "Ecommerce/SketchSortSelect",
  component: SketchSortSelect,
};
export default meta;

type Story = StoryObj<typeof SketchSortSelect>;

const options = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top Rated" },
];

export const Default: Story = {
  args: {
    options,
    selected: "featured",
  },
};

export const Interactive: Story = {
  render: () => {
    const [selected, setSelected] = useState("featured");
    return (
      <SketchSortSelect
        options={options}
        selected={selected}
        onChange={setSelected}
      />
    );
  },
};
