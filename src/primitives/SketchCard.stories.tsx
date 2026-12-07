import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchCard } from "./SketchCard";
import { colors, space, typography } from "../tokens";
import { SketchCardHeader, SketchCardTitle, SketchCardDescription, SketchCardContent, SketchCardFooter } from "./SketchCard";
import { SketchButton } from "./SketchButton";

const meta: Meta<typeof SketchCard> = {
  title: "Primitives/SketchCard",
  component: SketchCard,
};
export default meta;

type Story = StoryObj<typeof SketchCard>;

export const Basic: Story = {
  render: () => (
    <SketchCard style={{ maxWidth: 320 }}>
      <h3 style={{ margin: `0 0 ${space[2]}` }}>Weekly report</h3>
      <p style={{ margin: 0 }}>Sign-ups are up 12% on last week, and churn held steady.</p>
    </SketchCard>
  ),
};

export const Grid: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: space[4] }}>
      {["Projects", "Members", "Integrations"].map((t) => (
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
        <div style={{ fontSize: typography.size["3xl"], fontWeight: 900, color: colors.fg }}>£12.4k</div>
        <div style={{ fontSize: typography.size.sm, color: colors.muted, marginTop: space[1] }}>Monthly revenue</div>
      </SketchCard>
      <SketchCard block style={{ flex: 1, padding: space[5] }}>
        <div style={{ fontSize: typography.size["3xl"], fontWeight: 900, color: colors.fg }}>1,284</div>
        <div style={{ fontSize: typography.size.sm, color: colors.muted, marginTop: space[1] }}>Active users</div>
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
      Kick-off moved to Thursday at 10am.
    </SketchCard>
  ),
};
