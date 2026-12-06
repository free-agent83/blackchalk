import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTab } from "./SketchTab";
import { space } from "../tokens";

const meta: Meta<typeof SketchTab> = {
  title: "Primitives/SketchTab",
  component: SketchTab,
};
export default meta;

type Story = StoryObj<typeof SketchTab>;

// SketchTab is a building block that lives inside a tablist (SketchTabs supplies
// one in real use). The stories wrap it in role="tablist" so the demo is a valid
// tab widget — a lone role="tab" has no required tablist parent — and pass a roving
// tabIndex so the active tab is keyboard-reachable.
export const Active: Story = {
  args: { active: true, children: "Overview" },
  render: (args) => (
    <div role="tablist" aria-label="Example tabs" style={{ display: "flex", width: 320 }}>
      <SketchTab {...args} tabIndex={0} />
    </div>
  ),
};

export const Inactive: Story = {
  args: { active: false, children: "Settings" },
  render: (args) => (
    <div role="tablist" aria-label="Example tabs" style={{ display: "flex", width: 320 }}>
      <SketchTab {...args} tabIndex={0} />
    </div>
  ),
};

export const TabRow: Story = {
  render: () => {
    const tabs = ["Overview", "Activity", "Settings"];
    const [active, setActive] = useState(0);
    return (
      <div role="tablist" aria-label="Example tabs" style={{ display: "flex", width: 360 }}>
        {tabs.map((label, i) => (
          <SketchTab
            key={label}
            active={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {label}
          </SketchTab>
        ))}
      </div>
    );
  },
};

// A hand-built tab row with its own gap (how generated sketches lay out SketchTab
// outside SketchTabs). SketchTab carries no horizontal padding, so the row's gap is
// the whole spacing between labels — not gap + padding.
export const GappedRow: Story = {
  render: () => {
    const tabs = ["Open", "Closed", "Mine", "Archived"];
    const [active, setActive] = useState(0);
    return (
      <div role="tablist" aria-label="Issues" style={{ display: "flex", width: "max-content", gap: space[6] }}>
        {tabs.map((label, i) => (
          <SketchTab
            key={label}
            active={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {label}
          </SketchTab>
        ))}
      </div>
    );
  },
};
