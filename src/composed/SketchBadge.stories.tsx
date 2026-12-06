import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchBadge } from "./SketchBadge";
import { space } from "../tokens";

const meta: Meta<typeof SketchBadge> = {
  title: "Composed/SketchBadge",
  component: SketchBadge,
};
export default meta;

type Story = StoryObj<typeof SketchBadge>;

export const Default: Story = {
  render: () => <SketchBadge>New</SketchBadge>,
};

export const Muted: Story = {
  render: () => <SketchBadge variant="muted">Archived</SketchBadge>,
};

export const Group: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[2] }}>
      <SketchBadge>Active</SketchBadge>
      <SketchBadge variant="muted">Draft</SketchBadge>
      <SketchBadge>Beta</SketchBadge>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: space[2] }}>
      <SketchBadge size="sm">Small</SketchBadge>
      <SketchBadge size="md">Medium</SketchBadge>
      <SketchBadge size="lg">Large</SketchBadge>
    </div>
  ),
};

/** `onRemove` makes it a chip with a real remove button; Tab to it, Enter or Space removes. */
export const Removable: Story = {
  render: function Render() {
    const [tags, setTags] = useState(["design", "billing", "urgent"]);
    return (
      <div style={{ display: "flex", gap: space[2] }}>
        {tags.map((t) => (
          <SketchBadge key={t} onRemove={() => setTags((all) => all.filter((x) => x !== t))}>
            {t}
          </SketchBadge>
        ))}
      </div>
    );
  },
};
