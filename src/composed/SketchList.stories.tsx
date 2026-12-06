import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchList } from "./SketchList";
import { SketchListItem } from "./SketchListItem";

const meta: Meta<typeof SketchList> = {
  title: "Composed/SketchList",
  component: SketchList,
};
export default meta;

type Story = StoryObj<typeof SketchList>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <SketchList>
        <SketchListItem>Inbox</SketchListItem>
        <SketchListItem active>Starred</SketchListItem>
        <SketchListItem>Sent</SketchListItem>
        <SketchListItem>Drafts</SketchListItem>
      </SketchList>
    </div>
  ),
};

export const Clickable: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <SketchList>
        <SketchListItem onClick={() => alert("Inbox")}>Inbox</SketchListItem>
        <SketchListItem onClick={() => alert("Sent")}>Sent</SketchListItem>
        <SketchListItem onClick={() => alert("Trash")}>Trash</SketchListItem>
      </SketchList>
    </div>
  ),
};
