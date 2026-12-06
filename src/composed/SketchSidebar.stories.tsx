import type { Meta, StoryObj } from "@storybook/react-vite";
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

const nav = [
  { icon: "home" as const, label: "Dashboard", value: "dashboard", href: "#dashboard" },
  { icon: "search" as const, label: "Explore", value: "explore", href: "#explore" },
  {
    icon: "settings" as const,
    label: "Settings",
    children: [
      { label: "Profile", value: "profile", href: "#profile" },
      { label: "Billing", value: "billing", href: "#billing" },
    ],
  },
];

export const WithLinks: Story = {
  render: () => (
    <div style={{ height: 320, display: "flex" }}>
      <SketchSidebar items={nav} defaultValue="dashboard" />
    </div>
  ),
};

export const NestedGroup: Story = {
  render: () => (
    <div style={{ height: 320, display: "flex" }}>
      <SketchSidebar items={nav} defaultValue="billing" />
    </div>
  ),
};

export const Collapsed: Story = {
  render: () => (
    <div style={{ height: 320, display: "flex" }}>
      <SketchSidebar items={nav} defaultValue="dashboard" collapsed />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24 }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SketchSidebar key={size} aria-label={`Sidebar ${size}`} size={size} items={nav} defaultValue="dashboard" />
      ))}
    </div>
  ),
};
