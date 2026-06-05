import type { Meta, StoryObj } from "@storybook/react";
import { SketchCard } from "./SketchCard";
import { colors } from "../tokens";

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

// `inverted` = a dark highlighted surface whose content auto-inverts to light.
// Both cards below author their text the SAME way (colors.fg / colors.muted) —
// only the `inverted` prop differs.
export const Inverted: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16 }}>
      <SketchCard inverted block style={{ flex: 1, padding: 20 }}>
        <div style={{ fontSize: "1.8rem", fontWeight: 900, color: colors.fg }}>4.1 kWh</div>
        <div style={{ fontSize: "0.85rem", color: colors.muted, marginTop: 4 }}>Energy Usage</div>
      </SketchCard>
      <SketchCard block style={{ flex: 1, padding: 20 }}>
        <div style={{ fontSize: "1.8rem", fontWeight: 900, color: colors.fg }}>71 °F</div>
        <div style={{ fontSize: "0.85rem", color: colors.muted, marginTop: 4 }}>Avg Temp</div>
      </SketchCard>
    </div>
  ),
};
