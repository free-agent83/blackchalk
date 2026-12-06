import type { Meta, StoryObj } from "@storybook/react";
import { SketchButton } from "./SketchButton";
import { space } from "../tokens";

const meta: Meta<typeof SketchButton> = {
  title: "Primitives/SketchButton",
  component: SketchButton,
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "tertiary"] },
    disabled: { control: "boolean" },
  },
  args: { children: "Click me", variant: "secondary" },
};
export default meta;

type Story = StoryObj<typeof SketchButton>;

export const Secondary: Story = {};
export const Primary: Story = { args: { variant: "primary" } };
export const Tertiary: Story = { args: { variant: "tertiary" } };
export const Disabled: Story = { args: { disabled: true } };
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[4], alignItems: "center" }}>
      <SketchButton variant="primary">Primary</SketchButton>
      <SketchButton variant="secondary">Secondary</SketchButton>
      <SketchButton variant="tertiary">Tertiary</SketchButton>
    </div>
  ),
};
