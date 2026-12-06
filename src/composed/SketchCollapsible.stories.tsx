import type { Meta, StoryObj } from "@storybook/react-vite";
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

const Demo = ({ defaultOpen = false, disabled = false }: { defaultOpen?: boolean; disabled?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <SketchCollapsible open={open} onOpenChange={setOpen} disabled={disabled} style={{ maxWidth: 420 }}>
      <SketchCollapsibleTrigger>
        <SketchButton endIcon={<SketchIcon name={open ? "chevron-up" : "chevron-down"} size={18} aria-hidden />}>
          Advanced settings
        </SketchButton>
      </SketchCollapsibleTrigger>
      <SketchCollapsibleContent style={{ display: "grid", gap: space[3], paddingTop: space[3] }}>
        <SketchText variant="body">These rarely need changing.</SketchText>
        <SketchInput aria-label="Request timeout in seconds" defaultValue="30" />
      </SketchCollapsibleContent>
    </SketchCollapsible>
  );
};

export const Default: Story = { render: () => <Demo /> };

export const Open: Story = { render: () => <Demo defaultOpen /> };

export const Disabled: Story = { render: () => <Demo disabled /> };
