import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchCartItem } from "./SketchCartItem";

const meta: Meta<typeof SketchCartItem> = {
  title: "Ecommerce/SketchCartItem",
  component: SketchCartItem,
};
export default meta;

type Story = StoryObj<typeof SketchCartItem>;

export const Default: Story = {
  args: {
    name: "Hand-Knit Wool Beanie",
    price: "24.00",
    quantity: 2,
  },
};

export const Removable: Story = {
  args: {
    name: "Vintage Leather Satchel",
    price: "89.00",
    quantity: 1,
    onRemove: () => {},
  },
};

export const Interactive: Story = {
  render: () => {
    const [quantity, setQuantity] = useState(1);
    return (
      <div style={{ width: 420 }}>
        <SketchCartItem
          name="Ceramic Pour-Over Set"
          price="42.50"
          quantity={quantity}
          onQuantityChange={setQuantity}
          onRemove={() => setQuantity(0)}
        />
      </div>
    );
  },
};
