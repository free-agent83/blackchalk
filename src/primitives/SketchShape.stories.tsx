import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchShape } from "./SketchShape";
import { space } from "../tokens";

const meta: Meta<typeof SketchShape> = {
  title: "Primitives/SketchShape",
  component: SketchShape,
  argTypes: {
    shape: { control: "inline-radio", options: ["circle", "triangle", "rectangle"] },
  },
};
export default meta;

type Story = StoryObj<typeof SketchShape>;

export const Circle: Story = {
  args: { shape: "circle", size: 48 },
};

export const Triangle: Story = {
  args: { shape: "triangle", size: 48 },
};

export const Rectangle: Story = {
  args: { shape: "rectangle", size: 48 },
};

export const AllShapes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[6], alignItems: "flex-end" }}>
      <SketchShape shape="circle" size={48} />
      <SketchShape shape="triangle" size={48} />
      <SketchShape shape="rectangle" size={48} />
    </div>
  ),
};
