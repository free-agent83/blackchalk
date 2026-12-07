import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchFormField } from "./SketchFormField";
import { useState } from "react";
import { SketchCollapsible, SketchCollapsibleTrigger, SketchCollapsibleContent } from "./SketchCollapsible";
import { SketchButton } from "../primitives/SketchButton";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchInput } from "../primitives/SketchInput";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchCollapsible> = {
  title: "Composed/SketchCollapsible",
  component: SketchCollapsible,
};
export default meta;
type Story = StoryObj<typeof SketchCollapsible>;

/**
 * Where a collapsible belongs: inside a form, hiding the fields most people never touch. The
 * form reads complete without them; "Advanced settings" opens them in place, pushing the
 * buttons down, rather than over the page.
 */
const Demo = ({ defaultOpen = false, disabled = false }: { defaultOpen?: boolean; disabled?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <form onSubmit={(e) => e.preventDefault()} style={{ display: "grid", gap: space[4], maxWidth: 420 }}>
      <SketchText variant="title" as="h3" style={{ margin: 0 }}>New webhook</SketchText>
      <SketchFormField label="Endpoint URL">
        <SketchInput defaultValue="https://api.example.com/hooks/orders" />
      </SketchFormField>
      <SketchCollapsible open={open} onOpenChange={setOpen} disabled={disabled}>
        <SketchCollapsibleTrigger>
          <SketchButton variant="tertiary" size="sm" endIcon={<SketchIcon name={open ? "chevron-up" : "chevron-down"} size={16} aria-hidden />}>
            Advanced settings
          </SketchButton>
        </SketchCollapsibleTrigger>
        <SketchCollapsibleContent style={{ display: "grid", gap: space[3], paddingTop: space[3] }}>
          <SketchFormField label="Request timeout (seconds)">
            <SketchInput defaultValue="30" inputMode="numeric" />
          </SketchFormField>
          <SketchFormField label="Retries">
            <SketchInput defaultValue="3" inputMode="numeric" />
          </SketchFormField>
        </SketchCollapsibleContent>
      </SketchCollapsible>
      <div style={{ display: "flex", gap: space[3], justifyContent: "flex-end" }}>
        <SketchButton>Cancel</SketchButton>
        <SketchButton variant="primary" type="submit">Create webhook</SketchButton>
      </div>
    </form>
  );
};

const MEMBERS = ["Ana Ruiz", "Ben Okafor", "Chen Wei", "Dana Fox", "Eli Novak", "Farah Haddad", "Gus Lind"];

/** The other common use: a list that shows its first few rows and opens the rest in place. */
const ShowMoreDemo = () => {
  const [open, setOpen] = useState(false);
  const row = (name: string) => (
    <SketchText key={name} variant="body" as="li" style={{ margin: 0 }}>{name}</SketchText>
  );
  return (
    <SketchCollapsible open={open} onOpenChange={setOpen} style={{ maxWidth: 320 }}>
      <SketchText variant="label" as="p" style={{ margin: 0 }}>Members</SketchText>
      <ul style={{ listStyle: "none", padding: 0, margin: `${space[2]} 0 0`, display: "grid", gap: space[1] }}>
        {MEMBERS.slice(0, 3).map(row)}
      </ul>
      <SketchCollapsibleContent>
        <ul style={{ listStyle: "none", padding: 0, margin: `${space[1]} 0 0`, display: "grid", gap: space[1] }}>
          {MEMBERS.slice(3).map(row)}
        </ul>
      </SketchCollapsibleContent>
      <SketchCollapsibleTrigger>
        <SketchButton variant="tertiary" size="sm" style={{ marginTop: space[2] }}>
          {open ? "Show fewer" : `Show ${MEMBERS.length - 3} more`}
        </SketchButton>
      </SketchCollapsibleTrigger>
    </SketchCollapsible>
  );
};

export const Default: Story = { render: () => <Demo /> };

export const Open: Story = { render: () => <Demo defaultOpen /> };

export const ShowMore: Story = { render: () => <ShowMoreDemo /> };

export const Disabled: Story = { render: () => <Demo disabled /> };
