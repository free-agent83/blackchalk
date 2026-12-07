import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchDropdown } from "./SketchDropdown";
import { SketchDropdownMenuItem } from "./SketchDropdownMenu";
import { SketchButton } from "../primitives";
import { SketchToaster, toast } from "../feedback";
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
      <SketchToaster />
      <SketchDropdown aria-label="Options" trigger={<SketchButton>Options</SketchButton>}>
        <SketchDropdownMenuItem onSelect={() => toast("Edit")}>Edit</SketchDropdownMenuItem>
        <SketchDropdownMenuItem onSelect={() => toast("Duplicate")}>Duplicate</SketchDropdownMenuItem>
        <SketchDropdownMenuItem onSelect={() => toast("Delete")}>Delete</SketchDropdownMenuItem>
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
