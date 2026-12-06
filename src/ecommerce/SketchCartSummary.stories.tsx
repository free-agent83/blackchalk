import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchCartSummary } from "./SketchCartSummary";

const meta: Meta<typeof SketchCartSummary> = {
  title: "Ecommerce/SketchCartSummary",
  component: SketchCartSummary,
};
export default meta;

type Story = StoryObj<typeof SketchCartSummary>;

export const Default: Story = {
  args: {
    subtotal: "155.50",
    tax: "12.44",
    shipping: "8.00",
    total: "175.94",
  },
};

export const SubtotalOnly: Story = {
  args: {
    subtotal: "42.50",
    total: "42.50",
  },
};

export const FreeShipping: Story = {
  args: {
    subtotal: "120.00",
    tax: "9.60",
    shipping: "0.00",
    total: "129.60",
  },
};
