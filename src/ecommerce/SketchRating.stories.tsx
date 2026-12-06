import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchRating } from "./SketchRating";

const meta: Meta<typeof SketchRating> = {
  title: "Ecommerce/SketchRating",
  component: SketchRating,
};
export default meta;

type Story = StoryObj<typeof SketchRating>;

export const Default: Story = {
  args: {
    rating: 4,
  },
};

export const PartialStar: Story = {
  args: {
    rating: 3.5,
  },
};

export const Large: Story = {
  args: {
    rating: 5,
    size: 32,
  },
};
