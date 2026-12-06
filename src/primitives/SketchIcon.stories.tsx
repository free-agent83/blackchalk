import type { Meta, StoryObj } from "@storybook/react";
import { SketchIcon } from "./SketchIcon";
import { ICON_NAMES } from "./icon-paths";
import { space, typography } from "../tokens";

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
  name: `Gallery (all ${ICON_NAMES.length})`,
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: space[5] }}>
      {ICON_NAMES.map((name) => (
        <div key={name} style={{ textAlign: "center", fontFamily: "inherit", fontSize: typography.size.xs }}>
          <SketchIcon name={name} size={28} />
          <div style={{ marginTop: space[1.5], opacity: 0.7 }}>{name}</div>
        </div>
      ))}
    </div>
  ),
};
