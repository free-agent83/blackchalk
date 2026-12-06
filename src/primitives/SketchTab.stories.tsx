import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { SketchTab } from "./SketchTab";
import { space } from "../tokens";

const meta: Meta<typeof SketchTab> = {
  title: "Primitives/SketchTab",
  component: SketchTab,
};
export default meta;

type Story = StoryObj<typeof SketchTab>;

// SketchTab is a building block that lives inside a tablist (SketchTabs supplies
// one in real use). A lone tab has nothing to switch to, so these stories pair the
// tab in `args` with a second one and switch on click, with a roving tabIndex so the
// active tab is keyboard-reachable.
// `active` sets whether the args tab starts chosen: Inactive starts on the other tab.
function Pair({ active, children }: { active?: boolean; children?: ReactNode }) {
  const [first, setFirst] = useState(!!active);
  return (
    <div role="tablist" aria-label="Example tabs" style={{ display: "flex", gap: space[4], width: 320 }}>
      <SketchTab active={first} tabIndex={first ? 0 : -1} onClick={() => setFirst(true)}>
        {children}
      </SketchTab>
      <SketchTab active={!first} tabIndex={first ? -1 : 0} onClick={() => setFirst(false)}>
        Activity
      </SketchTab>
    </div>
  );
}

export const Active: Story = {
  args: { active: true, children: "Overview" },
  render: (args) => <Pair active={args.active}>{args.children}</Pair>,
};

export const Inactive: Story = {
  args: { active: false, children: "Settings" },
  render: (args) => <Pair active={args.active}>{args.children}</Pair>,
};

export const TabRow: Story = {
  render: () => {
    const tabs = ["Overview", "Activity", "Settings"];
    const [active, setActive] = useState(0);
    return (
      <div role="tablist" aria-label="Example tabs" style={{ display: "flex", gap: space[6], width: "max-content" }}>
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
