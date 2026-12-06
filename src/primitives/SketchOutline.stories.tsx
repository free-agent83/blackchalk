import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchOutline } from "./SketchOutline";
import { SketchText } from "./SketchText";
import { SketchButton } from "./SketchButton";
import { SketchDivider } from "./SketchDivider";
import { SketchImagePlaceholder } from "../feedback/SketchImagePlaceholder";
import { SketchBadge } from "../composed/SketchBadge";
import { fills, space } from "../tokens";

const meta: Meta<typeof SketchOutline> = {
  title: "Primitives/SketchOutline",
  component: SketchOutline,
  argTypes: {
    shape: { control: "inline-radio", options: ["rect", "rounded", "pill", "circle"] },
    tone: { control: "inline-radio", options: ["ink", "muted", "faint"] },
    weight: { control: "inline-radio", options: ["surface", "interactive"] },
  },
};
export default meta;

type Story = StoryObj<typeof SketchOutline>;

export const Rounded: Story = {
  args: {
    shape: "rounded",
    style: { padding: space[6], width: 280 },
    children: <SketchText>Anything can sit inside the line.</SketchText>,
  },
};

/** The four shapes, each drawn around its own content. */
export const Shapes: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[6], alignItems: "center" }}>
      <SketchOutline style={{ padding: space[5] }}>
        <SketchText>rect</SketchText>
      </SketchOutline>
      <SketchOutline shape="rounded" style={{ padding: space[5] }}>
        <SketchText>rounded</SketchText>
      </SketchOutline>
      <SketchOutline shape="pill" style={{ padding: `${space[2]} ${space[5]}` }}>
        <SketchText>pill</SketchText>
      </SketchOutline>
      <SketchOutline
        shape="circle"
        style={{ width: 96, height: 96, display: "grid", placeItems: "center" }}
      >
        <SketchText>circle</SketchText>
      </SketchOutline>
    </div>
  ),
};

/** Dashed for something provisional; a fill for something to pick out; faint for a quiet frame. */
export const Variations: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[6] }}>
      <SketchOutline dashed shape="rounded" style={{ padding: space[5], width: 200 }}>
        <SketchText variant="heading" as="p">Coming soon</SketchText>
        <SketchText variant="caption">Dashed: not built yet.</SketchText>
      </SketchOutline>
      <SketchOutline fill={fills.ghost} weight="interactive" style={{ padding: space[5], width: 200 }}>
        <SketchText variant="heading" as="p">Complete</SketchText>
        <SketchText variant="caption">Filled and heavier: the one to look at.</SketchText>
      </SketchOutline>
      <SketchOutline tone="faint" style={{ padding: space[5], width: 200 }}>
        <SketchText variant="heading" as="p">Storefront</SketchText>
        <SketchText variant="caption">Faint: a frame that stays out of the way.</SketchText>
      </SketchOutline>
    </div>
  ),
};

/**
 * A pricing panel, built by hand: a heavier outline, the type styles, a divider and a button.
 * Pieces like this belong to the page, not the catalogue.
 */
export const PricingPanel: Story = {
  render: () => (
    <SketchOutline weight="interactive" style={{ width: 360, maxWidth: "100%", padding: space[6], display: "grid", gap: space[3] }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: space[2] }}>
        <SketchText variant="title" as="p">Complete</SketchText>
        <SketchBadge>Recommended</SketchBadge>
      </div>
      <SketchText variant="caption">For a jeweller who wants customers to find the right stone in a sentence.</SketchText>
      <div style={{ display: "flex", alignItems: "baseline", gap: space[2] }}>
        <SketchText variant="display" as="p">£299</SketchText>
        <SketchText variant="heading" size="md" as="span">a month</SketchText>
      </div>
      <SketchDivider />
      <SketchText variant="body" size="sm">· Customers describe the diamond in their own words</SketchText>
      <SketchText variant="body" size="sm">· Three picks, each with its reason</SketchText>
      <SketchButton variant="primary" style={{ width: "100%" }}>Request a place</SketchButton>
    </SketchOutline>
  ),
};

/** A browser window, built by hand from the same primitive: a rectangle, three circles and a pill. */
export const BrowserFrame: Story = {
  render: () => (
    <SketchOutline style={{ width: 560, maxWidth: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: space[2], padding: `${space[2]} ${space[3]}` }}>
        {[0, 1, 2].map((i) => (
          <SketchOutline key={i} shape="circle" aria-hidden="true" style={{ width: 12, height: 12 }} />
        ))}
        <SketchOutline shape="pill" tone="muted" style={{ flex: 1, padding: `${space[0.5]} ${space[3]}` }}>
          <SketchText variant="caption" as="span">
            yourshop.com/diamonds
          </SketchText>
        </SketchOutline>
      </div>
      <SketchOutline tone="faint" style={{ padding: space[5], display: "grid", gap: space[3] }}>
        <SketchText variant="title" as="p">
          Find your diamond
        </SketchText>
        <SketchImagePlaceholder label="Your listing, your theme" height={160} />
      </SketchOutline>
    </SketchOutline>
  ),
};
