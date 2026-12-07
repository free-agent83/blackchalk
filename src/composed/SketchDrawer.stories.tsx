import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchDrawer, SketchDrawerTitle, SketchDrawerDescription, SketchDrawerClose } from "./SketchDrawer";
import { SketchButton, SketchCheckbox, SketchInput, SketchLabel, SketchText } from "../primitives";
import { SketchRadioGroup } from "./SketchRadioGroup";
import { SketchFormField } from "./SketchFormField";
import { SketchInputGroup, SketchInputGroupButton } from "./SketchInputGroup";
import { space, typography } from "../tokens";

const meta: Meta<typeof SketchDrawer> = {
  title: "Composed/SketchDrawer",
  component: SketchDrawer,
  // The open drawer fills the box it is placed in: give it a taller stage in the all-components page.
  parameters: { sweep: { minHeight: 520 } },
};
export default meta;
type Story = StoryObj<typeof SketchDrawer>;

/** Realistic panel content: the filters for an issue list, with a footer to apply them. */
const FilterList = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: space[6] }}>
    <SketchFormField label="Status">
      <SketchRadioGroup
        name="status"
        defaultValue="open"
        options={[
          { label: "Open", value: "open" },
          { label: "Closed", value: "closed" },
          { label: "Any", value: "any" },
        ]}
      />
    </SketchFormField>
    <div role="group" aria-labelledby="drawer-show" style={{ display: "flex", flexDirection: "column", gap: space[3] }}>
      {/* The same heading style as the Status field's label above. */}
      <span id="drawer-show" style={{ fontSize: typography.size.md, fontWeight: 600 }}>
        Show
      </span>
      {["Assigned to me", "Updated in the last 7 days", "Has attachments"].map((text, i) => (
        <SketchLabel key={text} style={{ display: "inline-flex", alignItems: "center", gap: space[2.5], cursor: "pointer" }}>
          <SketchCheckbox defaultChecked={i < 2} />
          {text}
        </SketchLabel>
      ))}
    </div>
    <div style={{ display: "flex", gap: space[3], justifyContent: "flex-end" }}>
      <SketchButton>Reset</SketchButton>
      <SketchButton variant="primary">Apply</SketchButton>
    </div>
  </div>
);

// Starts closed: an open drawer is modal (it locks the page's scroll), which a page holding
// many stories must not start in. The Open… stories below show it open.
const Demo = ({ side }: { side?: "left" | "right" | "bottom" }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ padding: space[6] }}>
      <SketchButton onClick={() => setOpen(true)}>Open {side ?? "right"} drawer</SketchButton>
      <SketchDrawer open={open} onClose={() => setOpen(false)} side={side} title="Filters">
        <FilterList />
      </SketchDrawer>
    </div>
  );
};

export const Right: Story = { render: () => <Demo side="right" /> };
export const Left: Story = { render: () => <Demo side="left" /> };
export const Bottom: Story = { render: () => <Demo side="bottom" /> };

/** Open-state stories, so the accessibility sweep sees the panel. */
export const OpenRight: Story = {
  render: () => (
    <SketchDrawer defaultOpen title="Filters">
      <FilterList />
    </SketchDrawer>
  ),
};

export const OpenBottom: Story = {
  render: () => (
    <SketchDrawer defaultOpen side="bottom" size={280} title="Share">
      <div style={{ display: "flex", flexDirection: "column", gap: space[4], maxWidth: 520 }}>
        <SketchText variant="body" style={{ margin: 0 }}>Anyone with the link can view this board.</SketchText>
        <SketchInputGroup>
          <SketchInput aria-label="Share link" readOnly defaultValue="https://example.com/b/roadmap-q3" />
          <SketchInputGroupButton>Copy link</SketchInputGroupButton>
        </SketchInputGroup>
      </div>
    </SketchDrawer>
  ),
};

/** The parts, with a trigger of its own. */
export const WithParts: Story = {
  render: () => (
    <SketchDrawer trigger={<SketchButton>Open details</SketchButton>} side="left">
      <SketchDrawerTitle>Invoice #1042</SketchDrawerTitle>
      <SketchDrawerDescription>Issued 3 March, due in 14 days.</SketchDrawerDescription>
      <SketchDrawerClose>
        <SketchButton>Close</SketchButton>
      </SketchDrawerClose>
    </SketchDrawer>
  ),
};
