import type { Meta, StoryObj } from "@storybook/react";
import { SketchSparkline } from "./SketchSparkline";

const meta: Meta<typeof SketchSparkline> = {
  title: "Charts/SketchSparkline",
  component: SketchSparkline,
};
export default meta;

type Story = StoryObj<typeof SketchSparkline>;

export const Default: Story = {
  render: () => <SketchSparkline data={[3, 7, 4, 9, 6, 11, 8, 14, 10]} />,
};

export const Wide: Story = {
  render: () => (
    <SketchSparkline
      data={[12, 9, 14, 8, 16, 11, 18, 13, 20, 15]}
      width={240}
      height={48}
    />
  ),
};
