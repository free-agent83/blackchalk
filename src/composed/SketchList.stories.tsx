import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchList } from "./SketchList";
import { SketchListItem } from "./SketchListItem";
import { SketchToaster, toast } from "../feedback";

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
      <SketchToaster />
      <SketchList>
        <SketchListItem onClick={() => toast("Opened Inbox")}>Inbox</SketchListItem>
        <SketchListItem onClick={() => toast("Opened Sent")}>Sent</SketchListItem>
        <SketchListItem onClick={() => toast("Opened Trash")}>Trash</SketchListItem>
      </SketchList>
    </div>
  ),
};
