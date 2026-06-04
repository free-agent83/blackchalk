import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchTab } from "./SketchTab";

const meta: Meta<typeof SketchTab> = {
  title: "Primitives/SketchTab",
  component: SketchTab,
};
export default meta;

type Story = StoryObj<typeof SketchTab>;

export const Active: Story = {
  args: { active: true, children: "Overview" },
  render: (args) => (
    <div style={{ display: "flex", width: 320 }}>
      <SketchTab {...args} />
    </div>
  ),
};

export const Inactive: Story = {
  args: { active: false, children: "Settings" },
  render: (args) => (
    <div style={{ display: "flex", width: 320 }}>
      <SketchTab {...args} />
    </div>
  ),
};

export const TabRow: Story = {
  render: () => {
    const tabs = ["Overview", "Activity", "Settings"];
    const [active, setActive] = useState(0);
    return (
      <div style={{ display: "flex", width: 360 }}>
        {tabs.map((label, i) => (
          <SketchTab key={label} active={i === active} onClick={() => setActive(i)}>
            {label}
          </SketchTab>
        ))}
      </div>
    );
  },
};
