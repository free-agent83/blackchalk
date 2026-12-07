import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchToggleGroup, SketchToggleGroupItem } from "./SketchToggleGroup";
import { space } from "../tokens";

const meta: Meta<typeof SketchToggleGroup> = {
  title: "Composed/SketchToggleGroup",
  component: SketchToggleGroup,
};
export default meta;
type Story = StoryObj<typeof SketchToggleGroup>;

export const Single: Story = {
  render: () => (
    <SketchToggleGroup type="single" defaultValue="list" aria-label="View">
      <SketchToggleGroupItem value="list">List</SketchToggleGroupItem>
      <SketchToggleGroupItem value="board">Board</SketchToggleGroupItem>
      <SketchToggleGroupItem value="calendar">Calendar</SketchToggleGroupItem>
    </SketchToggleGroup>
  ),
};

export const Multiple: Story = {
  render: () => (
    <SketchToggleGroup type="multiple" defaultValue={["bold", "italic"]} aria-label="Text style">
      <SketchToggleGroupItem value="bold">Bold</SketchToggleGroupItem>
      <SketchToggleGroupItem value="italic">Italic</SketchToggleGroupItem>
      <SketchToggleGroupItem value="underline">Underline</SketchToggleGroupItem>
    </SketchToggleGroup>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4], justifyItems: "start" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SketchToggleGroup key={size} type="single" size={size} defaultValue="day" aria-label={`Range (${size})`}>
          <SketchToggleGroupItem value="day">Day</SketchToggleGroupItem>
          <SketchToggleGroupItem value="week">Week</SketchToggleGroupItem>
          <SketchToggleGroupItem value="month">Month</SketchToggleGroupItem>
        </SketchToggleGroup>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4], justifyItems: "start" }}>
      <SketchToggleGroup type="single" defaultValue="email" disabled aria-label="Notify by">
        <SketchToggleGroupItem value="email">Email</SketchToggleGroupItem>
        <SketchToggleGroupItem value="sms">SMS</SketchToggleGroupItem>
      </SketchToggleGroup>
      <SketchToggleGroup type="single" defaultValue="monthly" aria-label="Billing">
        <SketchToggleGroupItem value="monthly">Monthly</SketchToggleGroupItem>
        <SketchToggleGroupItem value="yearly" disabled>
          Yearly
        </SketchToggleGroupItem>
      </SketchToggleGroup>
    </div>
  ),
};
