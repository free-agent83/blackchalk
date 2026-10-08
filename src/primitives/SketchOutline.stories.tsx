import type { Meta, StoryObj } from "@storybook/react";
import { SketchOutline } from "./SketchOutline";
import { SketchText } from "./SketchText";
import { SketchButton } from "./SketchButton";
import { SketchCard } from "./SketchCard";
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
 * A phone, built by hand from two rounded outlines and the catalogue: no device-frame
 * component needed. This is the pattern for anything the catalogue does not have.
 */
export const PhoneFrame: Story = {
  render: () => (
    <SketchOutline
      shape="rounded"
      radius={48}
      weight="interactive"
      style={{ width: 320, height: 640, padding: space[3] }}
    >
      <SketchOutline
        shape="rounded"
        radius={38}
        style={{
          height: "100%",
          padding: `${space[10]} ${space[4]} ${space[4]}`,
          display: "flex",
          flexDirection: "column",
          gap: space[3],
          overflow: "hidden",
        }}
      >
        <SketchOutline
          shape="pill"
          fill={fills.mid}
          tone="faint"
          aria-hidden="true"
          style={{ position: "absolute", top: space[3], left: "50%", width: 88, height: 24, marginLeft: -44 }}
        />
        <SketchText variant="label">Concept shop · demo stones</SketchText>
        <SketchText variant="heading" size="md" as="p">
          “A sparkly round, about 1.5 carats, under $7,000.”
        </SketchText>
        <div style={{ display: "flex", flexWrap: "wrap", gap: space[1.5] }}>
          <SketchBadge>Round</SketchBadge>
          <SketchBadge>1.35–1.65 ct</SketchBadge>
          <SketchBadge>Under $7,000</SketchBadge>
        </div>
        <SketchText variant="heading" as="p">
          3 of 39 stones fit your brief
        </SketchText>
        <SketchCard block>
          <SketchText variant="heading" size="md" as="p">Best value</SketchText>
          <SketchText variant="caption" size="xs">★ 95 · 1.48 ct · D · VS2 · $5,040</SketchText>
        </SketchCard>
        <div style={{ marginTop: "auto" }}>
          <SketchButton variant="primary" style={{ width: "100%" }}>
            See all 39
          </SketchButton>
        </div>
      </SketchOutline>
    </SketchOutline>
  ),
};

/** A browser window, from the same primitive: a rectangle, three circles and a pill. */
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
