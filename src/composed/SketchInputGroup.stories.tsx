import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchInputGroup, SketchInputGroupAddon, SketchInputGroupButton } from "./SketchInputGroup";
import { SketchFormField } from "./SketchFormField";
import { SketchInput, SketchIcon } from "../primitives";
import { SketchToaster, toast } from "../feedback";
import { space } from "../tokens";

const meta: Meta<typeof SketchInputGroup> = {
  title: "Composed/SketchInputGroup",
  component: SketchInputGroup,
};
export default meta;

type Story = StoryObj<typeof SketchInputGroup>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 360 } as const;

export const PrefixAndSuffix: Story = {
  render: () => (
    <div style={col}>
      <SketchInputGroup>
        <SketchInputGroupAddon>$</SketchInputGroupAddon>
        <SketchInput aria-label="Price in dollars" inputMode="decimal" defaultValue="24" />
        <SketchInputGroupAddon>/ month</SketchInputGroupAddon>
      </SketchInputGroup>
      <SketchInputGroup>
        <SketchInputGroupAddon>
          <SketchIcon name="link" size={16} />
        </SketchInputGroupAddon>
        <SketchInput aria-label="Link" placeholder="example.com" />
      </SketchInputGroup>
    </div>
  ),
};

export const WithButtons: Story = {
  render: () => (
    <div style={col}>
      <SketchToaster />
      <SketchInputGroup>
        <SketchInput aria-label="API key" readOnly defaultValue="sk-9f2c-41aa" />
        <SketchInputGroupButton onClick={() => toast("Copied to clipboard")}>Copy</SketchInputGroupButton>
      </SketchInputGroup>
      <SketchInputGroup>
        <SketchInputGroupButton side="start" aria-label="Search" onClick={() => toast("Searching…")}>
          <SketchIcon name="search" size={16} />
        </SketchInputGroupButton>
        <SketchInput aria-label="Invite code" placeholder="Invite code" />
        <SketchInputGroupButton onClick={() => toast("Code applied")}>Apply</SketchInputGroupButton>
      </SketchInputGroup>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchToaster />
      {(["sm", "md", "lg"] as const).map((size) => (
        <SketchInputGroup key={size} size={size}>
          <SketchInputGroupAddon>@</SketchInputGroupAddon>
          <SketchInput aria-label={`Handle, ${size}`} placeholder="handle" />
          <SketchInputGroupButton onClick={() => toast("That handle is free")}>Check</SketchInputGroupButton>
        </SketchInputGroup>
      ))}
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Website" error="Enter a domain, like example.com">
        <SketchInputGroup>
          <SketchInputGroupAddon>https://</SketchInputGroupAddon>
          <SketchInput defaultValue="not a domain" />
        </SketchInputGroup>
      </SketchFormField>
      <SketchInputGroup disabled>
        <SketchInput aria-label="Locked key" defaultValue="sk-0000" />
        <SketchInputGroupButton>Copy</SketchInputGroupButton>
      </SketchInputGroup>
    </div>
  ),
};
