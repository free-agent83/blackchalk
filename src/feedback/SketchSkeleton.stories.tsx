import type { Meta, StoryObj } from "@storybook/react";
import { SketchSkeleton } from "./SketchSkeleton";

const meta: Meta<typeof SketchSkeleton> = {
  title: "Feedback/SketchSkeleton",
  component: SketchSkeleton,
};
export default meta;
type Story = StoryObj<typeof SketchSkeleton>;

export const Line: Story = {
  render: () => <SketchSkeleton width={240} />,
};
export const Paragraph: Story = {
  render: () => <SketchSkeleton lines={4} width={320} />,
};
export const Block: Story = {
  render: () => <SketchSkeleton width={200} height={120} />,
};
