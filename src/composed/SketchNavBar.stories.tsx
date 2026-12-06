import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchNavBar } from "./SketchNavBar";
import { SketchButton } from "../primitives";

const meta: Meta<typeof SketchNavBar> = {
  title: "Composed/SketchNavBar",
  component: SketchNavBar,
};
export default meta;

type Story = StoryObj<typeof SketchNavBar>;

export const Default: Story = {
  render: () => <SketchNavBar title="Blackchalk" />,
};

export const WithActions: Story = {
  render: () => (
    <SketchNavBar title="Blackchalk">
      <SketchButton>Log in</SketchButton>
      <SketchButton variant="primary">Sign up</SketchButton>
    </SketchNavBar>
  ),
};
