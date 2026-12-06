import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchIcon } from "./SketchIcon";
import { ICON_NAMES } from "./icon-paths";
import { space, typography } from "../tokens";

const meta: Meta<typeof SketchIcon> = {
  title: "Primitives/SketchIcon",
  component: SketchIcon,
};
export default meta;

type Story = StoryObj<typeof SketchIcon>;

export const Default: Story = {
  args: { name: "search", size: 24 },
};

export const Large: Story = {
  args: { name: "star", size: 48 },
};

export const UnknownFallback: Story = {
  args: { name: "not-a-real-icon", size: 24 },
};

export const Gallery: Story = {
  name: `Gallery (all ${ICON_NAMES.length})`,
  // Seven whole rows fit a laptop-height canvas; the rest scroll, and each scroll stops on a row
  // so no glyph is ever cut through the middle.
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))",
        gridAutoRows: 72,
        gap: space[2],
        height: 72 * 7 + 8 * 6,
        overflowY: "auto",
        scrollSnapType: "y mandatory",
      }}
    >
      {ICON_NAMES.map((name) => (
        <div key={name} style={{ textAlign: "center", fontFamily: "inherit", fontSize: typography.size.xs, scrollSnapAlign: "start" }}>
          <SketchIcon name={name} size={24} />
          <div style={{ marginTop: space[1], opacity: 0.7, whiteSpace: "nowrap" }}>{name}</div>
        </div>
      ))}
    </div>
  ),
};

/** `size` takes pixels or a control size (sm 16, md 20, lg 24). Below about 24px the line reads as a speck. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: space[3] }}>
      <SketchIcon name="bell" size={24} />
      <SketchIcon name="bell" size={32} />
      <SketchIcon name="bell" size={48} />
      <SketchIcon name="bell" size={64} />
    </div>
  ),
};

/** The icons a SaaS app reaches for. */
export const SaasSet: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[4] }}>
      {["bell", "calendar", "clock", "home", "inbox", "lock", "log-out", "mail", "more-horizontal", "more-vertical", "upload", "file", "folder", "grid", "list", "refresh", "help"].map((n) => (
        <SketchIcon key={n} name={n} size="lg" aria-label={n} />
      ))}
    </div>
  ),
};
