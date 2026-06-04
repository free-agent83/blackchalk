import type { Meta, StoryObj } from "@storybook/react";
import { SketchCard } from "./SketchCard";

const meta: Meta<typeof SketchCard> = {
  title: "Primitives/SketchCard (de-wire target)",
  component: SketchCard,
};
export default meta;

type Story = StoryObj<typeof SketchCard>;

export const Basic: Story = {
  render: () => (
    <SketchCard style={{ maxWidth: 320 }}>
      <h3 style={{ margin: "0 0 8px" }}>Card title</h3>
      <p style={{ margin: 0 }}>A hand-drawn card. The border + paper grid should show through.</p>
    </SketchCard>
  ),
};

export const Grid: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
      {["One", "Two", "Three"].map((t) => (
        <SketchCard key={t}>
          <strong>{t}</strong>
        </SketchCard>
      ))}
    </div>
  ),
};
