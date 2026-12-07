import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSidebar } from "./SketchSidebar";

const meta: Meta<typeof SketchSidebar> = {
  title: "Composed/SketchSidebar",
  component: SketchSidebar,
};
export default meta;

type Story = StoryObj<typeof SketchSidebar>;

const items = [
  { icon: "home" as const, label: "Dashboard", value: "dashboard" },
  { icon: "search" as const, label: "Explore", value: "explore" },
  { icon: "user" as const, label: "Profile", value: "profile" },
  { icon: "settings" as const, label: "Settings", value: "settings" },
];

/** Controlled: the active marker follows the clicks. */
export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("dashboard");
    return (
      <div style={{ height: 320, display: "flex" }}>
        <SketchSidebar items={items} value={value} onValueChange={setValue} />
      </div>
    );
  },
};

export const WideNoIcons: Story = {
  render: () => {
    const [value, setValue] = useState("overview");
    return (
      <div style={{ height: 320, display: "flex" }}>
        <SketchSidebar
          width={280}
          value={value}
          onValueChange={setValue}
          items={[
            { label: "Overview", value: "overview" },
            { label: "Activity", value: "activity" },
            { label: "Reports", value: "reports" },
          ]}
        />
      </div>
    );
  },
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
