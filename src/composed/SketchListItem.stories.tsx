import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchListItem } from "./SketchListItem";
import { SketchToaster, toast } from "../feedback";

const meta: Meta<typeof SketchListItem> = {
  title: "Composed/SketchListItem",
  component: SketchListItem,
};
export default meta;

type Story = StoryObj<typeof SketchListItem>;

export const Default: Story = {
  render: () => <SketchListItem>Weekly planning notes</SketchListItem>,
};

export const Active: Story = {
  render: () => <SketchListItem active>Q3 roadmap review</SketchListItem>,
};

export const Clickable: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchListItem onClick={() => toast("Opened the onboarding checklist")}>Open the onboarding checklist</SketchListItem>
    </>
  ),
};
