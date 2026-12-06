import type { Meta, StoryObj } from "@storybook/react";
import { SketchDropdown } from "./SketchDropdown";
import { SketchListItem } from "./SketchListItem";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchDropdown> = {
  title: "Composed/SketchDropdown",
  component: SketchDropdown,
};
export default meta;

type Story = StoryObj<typeof SketchDropdown>;

export const Default: Story = {
  render: () => (
    <div style={{ padding: space[6] }}>
      <SketchDropdown aria-label="Options" trigger={<SketchButton>Options</SketchButton>}>
        <SketchListItem onClick={() => alert("Edit")}>Edit</SketchListItem>
        <SketchListItem onClick={() => alert("Duplicate")}>Duplicate</SketchListItem>
        <SketchListItem onClick={() => alert("Delete")}>Delete</SketchListItem>
      </SketchDropdown>
    </div>
  ),
};
