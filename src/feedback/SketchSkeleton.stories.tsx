import type { Meta, StoryObj } from "@storybook/react-vite";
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

export const Shapes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", width: 420 }}>
      <SketchSkeleton shape="circle" width={48} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        <SketchSkeleton lines={3} />
        <SketchSkeleton shape="rect" height={80} />
      </div>
    </div>
  ),
};
