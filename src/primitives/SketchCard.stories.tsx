import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchCard } from "./SketchCard";
import { colors, space, typography } from "../tokens";
import { SketchCardHeader, SketchCardTitle, SketchCardDescription, SketchCardContent, SketchCardFooter } from "./SketchCard";
import { SketchButton } from "./SketchButton";

const meta: Meta<typeof SketchCard> = {
  title: "Primitives/SketchCard (de-wire target)",
  component: SketchCard,
};
export default meta;

type Story = StoryObj<typeof SketchCard>;

export const Basic: Story = {
  render: () => (
    <SketchCard style={{ maxWidth: 320 }}>
      <h3 style={{ margin: `0 0 ${space[2]}` }}>Card title</h3>
      <p style={{ margin: 0 }}>A hand-drawn card. The border + paper grid should show through.</p>
    </SketchCard>
  ),
};

export const Grid: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: space[4] }}>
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
    <div style={{ display: "flex", gap: space[4] }}>
      <SketchCard inverted block style={{ flex: 1, padding: space[5] }}>
        <div style={{ fontSize: typography.size["3xl"], fontWeight: 900, color: colors.fg }}>4.1 kWh</div>
        <div style={{ fontSize: typography.size.sm, color: colors.muted, marginTop: space[1] }}>Energy Usage</div>
      </SketchCard>
      <SketchCard block style={{ flex: 1, padding: space[5] }}>
        <div style={{ fontSize: typography.size["3xl"], fontWeight: 900, color: colors.fg }}>71 °F</div>
        <div style={{ fontSize: typography.size.sm, color: colors.muted, marginTop: space[1] }}>Avg Temp</div>
      </SketchCard>
    </div>
  ),
};

/** The parts: header (title and description), content and footer. */
export const Parts: Story = {
  render: () => (
    <SketchCard style={{ width: 340 }}>
      <SketchCardHeader>
        <SketchCardTitle>Team plan</SketchCardTitle>
        <SketchCardDescription>Billed monthly, cancel any time.</SketchCardDescription>
      </SketchCardHeader>
      <SketchCardContent>Ten seats, shared projects and priority support.</SketchCardContent>
      <SketchCardFooter>
        <SketchButton variant="tertiary">Compare</SketchButton>
        <SketchButton variant="primary">Upgrade</SketchButton>
      </SketchCardFooter>
    </SketchCard>
  ),
};

/** `as` changes the element: here the card is a `<section>`. */
export const AsSection: Story = {
  render: () => (
    <SketchCard as="section" aria-label="Notes" style={{ width: 280 }}>
      Rendered as a section.
    </SketchCard>
  ),
};
