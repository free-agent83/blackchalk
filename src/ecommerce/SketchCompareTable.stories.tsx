import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchCompareTable } from "./SketchCompareTable";

const meta: Meta<typeof SketchCompareTable> = {
  title: "Ecommerce/SketchCompareTable",
  component: SketchCompareTable,
};
export default meta;

type Story = StoryObj<typeof SketchCompareTable>;

export const Default: Story = {
  args: {
    attributes: ["Price", "Weight", "Battery", "Warranty"],
    products: [
      {
        name: "Basic",
        attributes: {
          Price: "$49",
          Weight: "220g",
          Battery: "8 hrs",
          Warranty: "1 year",
        },
      },
      {
        name: "Pro",
        attributes: {
          Price: "$99",
          Weight: "180g",
          Battery: "16 hrs",
          Warranty: "2 years",
        },
      },
      {
        name: "Max",
        attributes: {
          Price: "$149",
          Weight: "160g",
          Battery: "30 hrs",
          Warranty: "3 years",
        },
      },
    ],
  },
};

export const TwoProducts: Story = {
  args: {
    attributes: ["Material", "Capacity", "Price"],
    products: [
      {
        name: "Linen Tote",
        attributes: { Material: "Linen", Capacity: "12L", Price: "$18" },
      },
      {
        name: "Leather Satchel",
        attributes: { Material: "Leather", Capacity: "8L", Price: "$89" },
      },
    ],
  },
};
