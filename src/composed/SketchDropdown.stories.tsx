import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchDropdown } from "./SketchDropdown";
import { SketchDropdownMenuItem } from "./SketchDropdownMenu";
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
        <SketchDropdownMenuItem onSelect={() => alert("Edit")}>Edit</SketchDropdownMenuItem>
        <SketchDropdownMenuItem onSelect={() => alert("Duplicate")}>Duplicate</SketchDropdownMenuItem>
        <SketchDropdownMenuItem onSelect={() => alert("Delete")}>Delete</SketchDropdownMenuItem>
      </SketchDropdown>
    </div>
  ),
};

/** Open-state story, so the accessibility sweep sees the menu. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[6], minHeight: 220 }}>
      <SketchDropdown defaultOpen aria-label="Options" trigger={<SketchButton>Options</SketchButton>}>
        <SketchDropdownMenuItem>Edit</SketchDropdownMenuItem>
        <SketchDropdownMenuItem>Duplicate</SketchDropdownMenuItem>
        <SketchDropdownMenuItem>Delete</SketchDropdownMenuItem>
      </SketchDropdown>
    </div>
  ),
};
