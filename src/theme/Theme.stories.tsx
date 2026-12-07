import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchThemeProvider, defaultTheme, darkTheme, type SketchTheme } from ".";
import { SketchButton, SketchCard, SketchText } from "../primitives";
import { SketchFilterBar } from "../composed";
import { space } from "../tokens";

// A custom theme stays monochrome: this one is pure black ink on white, with a firmer ramp.
// The whole ramp derives from `ink`.
const highContrast: SketchTheme = {
  id: "high-contrast",
  mode: "light",
  bg: "hsl(0, 0%, 100%)",
  fg: "hsl(0, 0%, 0%)",
  ink: "0, 0, 0",
  accent: "hsl(0, 0%, 20%)",
};

const Demo = ({ name }: { name: string }) => (
  <div style={{ display: "grid", gap: space[3], width: "100%", maxWidth: 280 }}>
    <SketchText variant="label">{name}</SketchText>
    <SketchCard block>
      <SketchText variant="heading" as="p">Team plan</SketchText>
      <SketchText variant="caption">12 seats, billed monthly.</SketchText>
    </SketchCard>
    <div style={{ display: "flex", gap: space[3], flexWrap: "wrap" }}>
      <SketchButton variant="primary" size="sm">Upgrade</SketchButton>
      <SketchButton size="sm">Compare</SketchButton>
    </div>
    <SketchFilterBar filters={[{ label: "All", active: true }, { label: "Open" }, { label: "Done" }]} />
  </div>
);

const meta: Meta = {
  title: "Theme/SketchThemeProvider",
};
export default meta;
type Story = StoryObj;

const panel = { padding: space[5], width: "fit-content" } as const;

export const Default: Story = {
  render: () => (
    <SketchThemeProvider theme={defaultTheme} style={panel}>
      <Demo name="Default" />
    </SketchThemeProvider>
  ),
};

export const HighContrast: Story = {
  render: () => (
    <SketchThemeProvider theme={highContrast} style={panel}>
      <Demo name="High contrast" />
    </SketchThemeProvider>
  ),
};

export const Dark: Story = {
  render: () => (
    <SketchThemeProvider theme={darkTheme} style={panel}>
      <Demo name="Dark" />
    </SketchThemeProvider>
  ),
};

export const SideBySide: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: space[3], maxWidth: 860 }}>
      <SketchThemeProvider theme={defaultTheme} style={{ padding: space[4] }}>
        <Demo name="Default" />
      </SketchThemeProvider>
      <SketchThemeProvider theme={highContrast} style={{ padding: space[4] }}>
        <Demo name="High contrast" />
      </SketchThemeProvider>
      <SketchThemeProvider theme={darkTheme} style={{ padding: space[4] }}>
        <Demo name="Dark" />
      </SketchThemeProvider>
    </div>
  ),
};
