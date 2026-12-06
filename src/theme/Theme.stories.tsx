import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchThemeProvider, defaultTheme, darkTheme, type SketchTheme } from ".";
import { SketchButton, SketchCard } from "../primitives";
import { SketchFilterBar } from "../ecommerce";
import { space } from "../tokens";

// A non-grey theme: dark-brown ink on cream. The whole ramp derives from `ink`.
const sepia: SketchTheme = {
  id: "sepia",
  mode: "light",
  bg: "hsl(38, 38%, 90%)",
  fg: "hsl(24, 45%, 18%)",
  ink: "70, 45, 28",
  accent: "hsl(24, 40%, 32%)",
};

const Demo = () => (
  <div style={{ display: "grid", gap: space[4], maxWidth: 320 }}>
    <SketchCard block>
      <strong>Card</strong>
      <p style={{ margin: `${space[1]} 0 0` }}>Themed content.</p>
    </SketchCard>
    <div style={{ display: "flex", gap: space[3] }}>
      <SketchButton variant="primary">Primary</SketchButton>
      <SketchButton>Secondary</SketchButton>
    </div>
    <SketchFilterBar filters={[{ label: "All", active: true }, { label: "New" }, { label: "Sale" }]} />
  </div>
);

const meta: Meta = {
  title: "Theme/SketchThemeProvider",
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <SketchThemeProvider theme={defaultTheme} style={{ padding: space[8], minHeight: "100vh" }}>
      <Demo />
    </SketchThemeProvider>
  ),
};

export const Sepia: Story = {
  render: () => (
    <SketchThemeProvider theme={sepia} style={{ padding: space[8], minHeight: "100vh" }}>
      <Demo />
    </SketchThemeProvider>
  ),
};

export const Dark: Story = {
  render: () => (
    <SketchThemeProvider theme={darkTheme} style={{ padding: space[8], minHeight: "100vh" }}>
      <Demo />
    </SketchThemeProvider>
  ),
};

export const SideBySide: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
      <SketchThemeProvider theme={defaultTheme} style={{ padding: space[6], minHeight: 380 }}>
        <Demo />
      </SketchThemeProvider>
      <SketchThemeProvider theme={sepia} style={{ padding: space[6], minHeight: 380 }}>
        <Demo />
      </SketchThemeProvider>
      <SketchThemeProvider theme={darkTheme} style={{ padding: space[6], minHeight: 380 }}>
        <Demo />
      </SketchThemeProvider>
    </div>
  ),
};
