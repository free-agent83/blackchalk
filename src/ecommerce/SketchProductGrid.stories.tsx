import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchProductGrid } from "./SketchProductGrid";
import { SketchProductCard } from "./SketchProductCard";

const meta: Meta<typeof SketchProductGrid> = {
  title: "Ecommerce/SketchProductGrid",
  component: SketchProductGrid,
};
export default meta;

type Story = StoryObj<typeof SketchProductGrid>;

const cards = [
  <SketchProductCard key="1" title="Hand-Knit Wool Beanie" price="24.00" />,
  <SketchProductCard key="2" title="Vintage Leather Satchel" price="89.00" originalPrice="129.00" />,
  <SketchProductCard key="3" title="Ceramic Pour-Over Set" price="42.50" />,
  <SketchProductCard key="4" title="Linen Tote Bag" price="18.00" />,
  <SketchProductCard key="5" title="Brass Desk Lamp" price="76.00" />,
  <SketchProductCard key="6" title="Recycled Notebook" price="9.00" />,
];

export const Default: Story = {
  args: {
    children: cards,
  },
};

export const TwoColumns: Story = {
  args: {
    columns: 2,
    children: cards,
  },
};

export const FourColumns: Story = {
  args: {
    columns: 4,
    children: cards,
  },
};
