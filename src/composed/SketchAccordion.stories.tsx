import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAccordion } from "./SketchAccordion";
import { space } from "../tokens";

const meta: Meta<typeof SketchAccordion> = {
  title: "Composed/SketchAccordion",
  component: SketchAccordion,
};
export default meta;
type Story = StoryObj<typeof SketchAccordion>;

const items = [
  { title: "Can I change my plan later?", content: "Yes. Upgrades apply straight away; downgrades at the end of the billing period." },
  { title: "How do I invite my team?", content: "Open Settings, then Members, and send an invite by email. Invites last seven days." },
  { title: "Where is my data stored?", content: "In the region you chose when you created the workspace." },
];

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <SketchAccordion items={items} defaultValue="0" />
    </div>
  ),
};

export const Multiple: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <SketchAccordion items={items} type="multiple" defaultValue={["0", "1"]} />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ maxWidth: 420, display: "grid", gap: space[8], paddingBottom: space[6] }}>
      {/* Each opens a different question, so no two open panels share a name. */}
      {(["sm", "md", "lg"] as const).map((size, i) => (
        <SketchAccordion key={size} size={size} items={items} defaultValue={String(i)} />
      ))}
    </div>
  ),
};
