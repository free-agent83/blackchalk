import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchThemeToggle } from "./SketchThemeToggle";

const meta: Meta<typeof SketchThemeToggle> = {
  title: "Composed/SketchThemeToggle",
  component: SketchThemeToggle,
};
export default meta;

type Story = StoryObj<typeof SketchThemeToggle>;

export const Default: Story = {
  render: () => <SketchThemeToggle />,
};

export const CustomLabel: Story = {
  render: () => <SketchThemeToggle label="Night theme" />,
};
