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
        A panel is a titled card for grouping related content on a page.
      </p>
    </SketchPanel>
  ),
};

export const WithoutTitle: Story = {
  render: () => (
    <SketchPanel>
      <p style={{ margin: 0 }}>A panel without a title — just padded content.</p>
    </SketchPanel>
  ),
};
