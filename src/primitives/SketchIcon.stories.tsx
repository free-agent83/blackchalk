import type { Meta, StoryObj } from "@storybook/react";
import { SketchIcon } from "./SketchIcon";

const meta: Meta<typeof SketchIcon> = {
  title: "Primitives/SketchIcon",
  component: SketchIcon,
};
export default meta;

type Story = StoryObj<typeof SketchIcon>;

export const Default: Story = {
  args: { name: "search", size: 24 },
};

export const Large: Story = {
  args: { name: "star", size: 48 },
};

export const UnknownFallback: Story = {
  args: { name: "not-a-real-icon", size: 24 },
};

export const Gallery: Story = {
  render: () => {
    const names = ["search", "close", "check", "plus", "settings", "user", "star", "trash"];
    return (
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {names.map((name) => (
          <div key={name} style={{ textAlign: "center", fontFamily: "inherit", fontSize: 11 }}>
            <SketchIcon name={name} size={28} />
            <div>{name}</div>
          </div>
        ))}
      </div>
    );
  },
};
