import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTabBar } from "./SketchTabBar";

const meta: Meta<typeof SketchTabBar> = {
  title: "Composed/SketchTabBar",
  component: SketchTabBar,
};
export default meta;
type Story = StoryObj<typeof SketchTabBar>;

const items = [
  { icon: "home" as const, label: "Home" },
  { icon: "search" as const, label: "Search" },
  { icon: "bell" as const, label: "Alerts" },
  { icon: "user" as const, label: "Profile" },
];

export const Default: Story = {
  render: () => {
    const Demo = () => {
      const [active, setActive] = useState("0");
      return (
        <div style={{ width: 360, margin: "0 auto" }}>
          <SketchTabBar items={items} value={active} onValueChange={setActive} />
        </div>
      );
    };
    return <Demo />;
  },
};

export const WithLinks: Story = {
  render: () => (
    <div style={{ width: 360, margin: "0 auto" }}>
      <SketchTabBar
        aria-label="Sections"
        defaultValue="search"
        items={[
          { icon: "home", label: "Home", value: "home", href: "#home" },
          { icon: "search", label: "Search", value: "search", href: "#search" },
          { icon: "bell", label: "Alerts", value: "alerts", href: "#alerts" },
        ]}
      />
    </div>
  ),
};
