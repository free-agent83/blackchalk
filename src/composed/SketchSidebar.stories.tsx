import type { Meta, StoryObj } from "@storybook/react";
import { SketchSidebar } from "./SketchSidebar";

const meta: Meta<typeof SketchSidebar> = {
  title: "Composed/SketchSidebar",
  component: SketchSidebar,
};
export default meta;

type Story = StoryObj<typeof SketchSidebar>;

const items = [
  { icon: "home" as const, label: "Dashboard", active: true, onClick: () => {} },
  { icon: "search" as const, label: "Explore", onClick: () => {} },
  { icon: "user" as const, label: "Profile", onClick: () => {} },
  { icon: "settings" as const, label: "Settings", onClick: () => {} },
];

export const Default: Story = {
  render: () => (
    <div style={{ height: 320, display: "flex" }}>
      <SketchSidebar items={items} />
    </div>
  ),
};

export const WideNoIcons: Story = {
  render: () => (
    <div style={{ height: 320, display: "flex" }}>
      <SketchSidebar
        width={280}
        items={[
          { label: "Overview", active: true, onClick: () => {} },
          { label: "Activity", onClick: () => {} },
          { label: "Reports", onClick: () => {} },
        ]}
      />
    </div>
  ),
};
