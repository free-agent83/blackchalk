import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchResizable, SketchResizablePanel, SketchResizableHandle } from "./SketchResizable";
import { SketchText } from "../primitives/SketchText";
import { SketchOutline } from "../primitives/SketchOutline";
import { space } from "../tokens";

const meta: Meta<typeof SketchResizable> = {
  title: "Composed/SketchResizable",
  component: SketchResizable,
};
export default meta;
type Story = StoryObj<typeof SketchResizable>;

const Pane = ({ title }: { title: string }) => (
  <div style={{ padding: space[3] }}>
    <SketchText variant="heading">{title}</SketchText>
  </div>
);

export const Horizontal: Story = {
  render: () => (
    <SketchOutline style={{ maxWidth: 560, padding: space[1] }}>
      <SketchResizable style={{ height: 200 }}>
        <SketchResizablePanel defaultSize={30} minSize={20} maxSize={60}>
          <Pane title="List" />
        </SketchResizablePanel>
        <SketchResizableHandle aria-label="Resize list" />
        <SketchResizablePanel>
          <Pane title="Detail" />
        </SketchResizablePanel>
      </SketchResizable>
    </SketchOutline>
  ),
};

export const Vertical: Story = {
  render: () => (
    <SketchOutline style={{ maxWidth: 560, padding: space[1] }}>
      <SketchResizable orientation="vertical" style={{ height: 320 }}>
        <SketchResizablePanel defaultSize={60}>
          <Pane title="Editor" />
        </SketchResizablePanel>
        <SketchResizableHandle aria-label="Resize editor" />
        <SketchResizablePanel>
          <Pane title="Output" />
        </SketchResizablePanel>
      </SketchResizable>
    </SketchOutline>
  ),
};

export const ThreePanels: Story = {
  render: () => (
    <SketchOutline style={{ maxWidth: 640, padding: space[1] }}>
      <SketchResizable style={{ height: 200 }}>
        <SketchResizablePanel defaultSize={25}>
          <Pane title="Files" />
        </SketchResizablePanel>
        <SketchResizableHandle aria-label="Resize files" />
        <SketchResizablePanel defaultSize={50}>
          <Pane title="Page" />
        </SketchResizablePanel>
        <SketchResizableHandle aria-label="Resize notes" />
        <SketchResizablePanel defaultSize={25}>
          <Pane title="Notes" />
        </SketchResizablePanel>
      </SketchResizable>
    </SketchOutline>
  ),
};

/** A disabled handle keeps its grip, drawn faint, so the panels read as fixed rather than unfinished. */
export const DisabledHandle: Story = {
  render: () => (
    <SketchOutline style={{ maxWidth: 560, padding: space[1] }}>
      <SketchResizable style={{ height: 200 }}>
        <SketchResizablePanel defaultSize={50}>
          <Pane title="Navigation" />
        </SketchResizablePanel>
        <SketchResizableHandle disabled aria-label="Resize fixed panel" />
        <SketchResizablePanel>
          <Pane title="Content" />
        </SketchResizablePanel>
      </SketchResizable>
    </SketchOutline>
  ),
};
