import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPriceTag } from "./SketchPriceTag";

const meta: Meta<typeof SketchPriceTag> = {
  title: "Ecommerce/SketchPriceTag",
  component: SketchPriceTag,
};
export default meta;

type Story = StoryObj<typeof SketchPriceTag>;

export const Default: Story = {
  args: {
    price: "42.50",
  },
};

export const Discounted: Story = {
  args: {
    price: "89.00",
    originalPrice: "129.00",
  },
};

export const CustomCurrency: Story = {
  args: {
    price: "39.99",
    originalPrice: "59.99",
    currency: "£",
  },
};
