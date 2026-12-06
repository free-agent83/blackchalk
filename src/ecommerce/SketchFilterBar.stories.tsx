import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchFilterBar } from "./SketchFilterBar";

const meta: Meta<typeof SketchFilterBar> = {
  title: "Ecommerce/SketchFilterBar (de-wire target)",
  component: SketchFilterBar,
};
export default meta;

type Story = StoryObj<typeof SketchFilterBar>;

export const Default: Story = {
  args: {
    filters: [
      { label: "All", active: true },
      { label: "New" },
      { label: "Popular" },
      { label: "Sale" },
    ],
  },
};
