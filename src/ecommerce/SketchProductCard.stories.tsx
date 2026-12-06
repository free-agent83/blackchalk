import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchProductCard } from "./SketchProductCard";

const meta: Meta<typeof SketchProductCard> = {
  title: "Ecommerce/SketchProductCard",
  component: SketchProductCard,
};
export default meta;

type Story = StoryObj<typeof SketchProductCard>;

export const Default: Story = {
  args: {
    title: "Hand-Knit Wool Beanie",
    price: "24.00",
  },
};

export const OnSale: Story = {
  args: {
    title: "Vintage Leather Satchel",
    price: "89.00",
    originalPrice: "129.00",
  },
};

export const CustomAction: Story = {
  args: {
    title: "Ceramic Pour-Over Set",
    price: "42.50",
    actionLabel: "Buy Now",
  },
};
