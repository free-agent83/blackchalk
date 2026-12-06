import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchImagePlaceholder } from "./SketchImagePlaceholder";

const meta: Meta<typeof SketchImagePlaceholder> = {
  title: "Feedback/SketchImagePlaceholder",
  component: SketchImagePlaceholder,
};
export default meta;

type Story = StoryObj<typeof SketchImagePlaceholder>;

export const Default: Story = {
  render: () => <SketchImagePlaceholder width={240} height={150} />,
};

export const WithLabel: Story = {
  render: () => (
    <SketchImagePlaceholder width={240} height={180} label="No image yet" />
  ),
};

export const Fluid: Story = {
  render: () => (
    <div style={{ width: 480 }}>
      <SketchImagePlaceholder height={220} label="Fills its parent" />
    </div>
  ),
};
