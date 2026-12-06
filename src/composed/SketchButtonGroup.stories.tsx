import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchButtonGroup } from "./SketchButtonGroup";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchButtonGroup> = {
  title: "Composed/SketchButtonGroup",
  component: SketchButtonGroup,
};
export default meta;

type Story = StoryObj<typeof SketchButtonGroup>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchButtonGroup>
        <SketchButton>Cancel</SketchButton>
        <SketchButton variant="primary">Save</SketchButton>
      </SketchButtonGroup>
    </div>
  ),
};

export const Capped: Story = {
  render: () => (
    <SketchButtonGroup maxWidth={240} gap={space[1]}>
      <SketchButton>One</SketchButton>
      <SketchButton>Two</SketchButton>
      <SketchButton>Three</SketchButton>
    </SketchButtonGroup>
  ),
};
