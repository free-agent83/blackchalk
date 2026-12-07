import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPanel } from "./SketchPanel";

const meta: Meta<typeof SketchPanel> = {
  title: "Layout/SketchPanel",
  component: SketchPanel,
};
export default meta;

type Story = StoryObj<typeof SketchPanel>;

export const Default: Story = {
  render: () => (
    <SketchPanel title="Account details">
      <p style={{ margin: 0 }}>
        Ada Lovelace, ada@example.com. Admin since March 2024.
      </p>
    </SketchPanel>
  ),
};

export const WithoutTitle: Story = {
  render: () => (
    <SketchPanel>
      <p style={{ margin: 0 }}>Your trial ends in 12 days. Add a card to keep your projects.</p>
    </SketchPanel>
  ),
};
