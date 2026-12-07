import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { SketchButton, SketchCard, SketchInput, SketchOutline, SketchText } from "../primitives";
import { SketchProgress } from "../primitives/SketchProgress";
import { space } from "../tokens";

// One value scales every drawn line in its subtree: `roughness` on the theme, or
// `--sketch-roughness` on any element, as here. The roughness tokens still set each line's
// wobble relative to the others; this only turns the whole system up or down. The columns
// paint nothing of their own, so they sit on the page's paper in light and dark alike.
const wobble = (roughness: number) => ({ "--sketch-roughness": roughness }) as CSSProperties;

const Sample = ({ label }: { label: string }) => (
  <div style={{ display: "grid", gap: space[3], width: 220 }}>
    <SketchText variant="label">{label}</SketchText>
    <SketchCard block>
      <SketchText variant="heading" as="p">Team plan</SketchText>
      <SketchText variant="caption">12 seats · billed monthly</SketchText>
    </SketchCard>
    <SketchInput aria-label={`Search (${label})`} placeholder="Search projects…" />
    <SketchProgress value={60} percentage aria-label={`Progress (${label})`} />
    <SketchOutline shape="rounded" style={{ padding: space[3] }}>
      <SketchText variant="caption">Invite your team</SketchText>
    </SketchOutline>
    <SketchButton variant="primary">Start a trial</SketchButton>
  </div>
);

const meta: Meta = { title: "Theme/Wobble" };
export default meta;

type Story = StoryObj;

/** Calm (0.5), as designed (1) and scrappy (1.5), side by side. */
export const Comparison: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[6] }}>
      {[0.5, 1, 1.5].map((r) => (
        <div key={r} style={wobble(r)}>
          <Sample label={`roughness ${r}`} />
        </div>
      ))}
    </div>
  ),
};
