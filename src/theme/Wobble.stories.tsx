import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchThemeProvider, defaultTheme, type SketchTheme } from ".";
import { SketchButton, SketchCard, SketchInput, SketchOutline, SketchText } from "../primitives";
import { SketchProgress } from "../primitives/SketchProgress";
import { space } from "../tokens";

// One theme value scales every drawn line in its subtree. The roughness tokens still set
// each line's wobble relative to the others; this only turns the whole system up or down.
const at = (roughness: number): SketchTheme => ({ ...defaultTheme, id: `wobble-${roughness}`, roughness });

const Sample = ({ label }: { label: string }) => (
  <div style={{ display: "grid", gap: space[3], width: 220 }}>
    <SketchText variant="label">{label}</SketchText>
    <SketchCard block>
      <SketchText variant="heading" as="p">Best value</SketchText>
      <SketchText variant="caption">★ 95 · 1.48 ct · D · VS2</SketchText>
    </SketchCard>
    <SketchInput aria-label={`Search (${label})`} placeholder="A sparkly round…" />
    <SketchProgress value={60} aria-label={`Progress (${label})`} />
    <SketchOutline shape="rounded" style={{ padding: space[3] }}>
      <SketchText variant="caption">A rounded outline</SketchText>
    </SketchOutline>
    <SketchButton variant="primary">Request a place</SketchButton>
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
        <SketchThemeProvider key={r} theme={at(r)} style={{ padding: space[4] }}>
          <Sample label={`roughness ${r}`} />
        </SketchThemeProvider>
      ))}
    </div>
  ),
};
