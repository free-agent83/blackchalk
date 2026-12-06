import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchOrderStatus } from "./SketchOrderStatus";

const meta: Meta<typeof SketchOrderStatus> = {
  title: "Ecommerce/SketchOrderStatus",
  component: SketchOrderStatus,
};
export default meta;

type Story = StoryObj<typeof SketchOrderStatus>;

export const Default: Story = {
  args: {
    currentStep: 1,
  },
};

export const Shipped: Story = {
  args: {
    currentStep: 2,
  },
};

export const Delivered: Story = {
  args: {
    steps: ["Placed", "Confirmed", "Shipped", "Delivered"],
    currentStep: 3,
  },
};
