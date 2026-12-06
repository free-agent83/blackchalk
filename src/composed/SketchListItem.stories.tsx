import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchListItem } from "./SketchListItem";

const meta: Meta<typeof SketchListItem> = {
  title: "Composed/SketchListItem",
  component: SketchListItem,
};
export default meta;

type Story = StoryObj<typeof SketchListItem>;

export const Default: Story = {
  render: () => <SketchListItem>A plain list item</SketchListItem>,
};

export const Active: Story = {
  render: () => <SketchListItem active>An active list item</SketchListItem>,
};

export const Clickable: Story = {
  render: () => (
    <SketchListItem onClick={() => alert("Clicked")}>Click me</SketchListItem>
  ),
};
