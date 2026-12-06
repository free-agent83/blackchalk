import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchInventoryBadge } from "./SketchInventoryBadge";

const meta: Meta<typeof SketchInventoryBadge> = {
  title: "Ecommerce/SketchInventoryBadge",
  component: SketchInventoryBadge,
};
export default meta;

type Story = StoryObj<typeof SketchInventoryBadge>;

export const InStock: Story = {
  args: {
    status: "in-stock",
  },
};

export const LowStock: Story = {
  args: {
    status: "low-stock",
  },
};

export const OutOfStock: Story = {
  args: {
    status: "out-of-stock",
  },
};
