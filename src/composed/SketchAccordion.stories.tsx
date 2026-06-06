import type { Meta, StoryObj } from "@storybook/react";
import { SketchAccordion } from "./SketchAccordion";

const meta: Meta<typeof SketchAccordion> = {
  title: "Composed/SketchAccordion",
  component: SketchAccordion,
};
export default meta;
type Story = StoryObj<typeof SketchAccordion>;

const items = [
  { title: "What is Blackchalk?", content: "A hand-drawn, monochrome React UI kit built on rough.js." },
  { title: "Is it responsive?", content: "Yes — components collapse and reflow on small screens." },
  { title: "Can I theme it?", content: "Light and dark, derived from a single ink token." },
];

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <SketchAccordion items={items} defaultOpen={[0]} />
    </div>
  ),
};

export const Multiple: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <SketchAccordion items={items} allowMultiple defaultOpen={[0, 1]} />
    </div>
  ),
};
