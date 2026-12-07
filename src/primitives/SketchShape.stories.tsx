import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchShape } from "./SketchShape";
import { SketchImagePlaceholder } from "../feedback/SketchImagePlaceholder";
import { SketchText } from "./SketchText";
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

export const AllShapes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[6], alignItems: "flex-end" }}>
      <SketchShape shape="circle" size={48} />
      <SketchShape shape="triangle" size={48} />
      <SketchShape shape="rectangle" size={48} />
    </div>
  ),
};

export const Circle: Story = {
  args: { shape: "circle", size: 48 },
};

export const Triangle: Story = {
  args: { shape: "triangle", size: 48 },
};

export const Rectangle: Story = {
  args: { shape: "rectangle", size: 48 },
};

/**
 * What it is for: standing in for a picture that is not drawn yet. A circle is an avatar, a
 * rectangle an image, a triangle a play button.
 */
export const AsPlaceholders: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[6], maxWidth: 360 }}>
      <div style={{ display: "flex", gap: space[3], alignItems: "center" }}>
        <SketchShape shape="circle" size={48} aria-label="Avatar" />
        <div>
          <SketchText variant="heading" size="md" as="p">Sam Reyes</SketchText>
          <SketchText variant="caption" size="xs">Posted a new photo</SketchText>
        </div>
      </div>
      <SketchImagePlaceholder height={200} label="Photo" />
      <div style={{ display: "flex", gap: space[3] }}>
        <SketchShape shape="rectangle" size={72} />
        <SketchShape shape="rectangle" size={72} />
        <SketchShape shape="triangle" size={72} aria-label="Play" />
      </div>
    </div>
  ),
};
