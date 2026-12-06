import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchText, type SketchTextVariant } from "./SketchText";
import { SketchButton } from "./SketchButton";
import { SketchButtonGroup } from "../composed/SketchButtonGroup";
import { space } from "../tokens";

const meta: Meta<typeof SketchText> = {
  title: "Primitives/SketchText",
  component: SketchText,
  argTypes: {
    variant: {
      control: "select",
      options: ["display", "title", "heading", "lead", "body", "label", "caption", "note"],
    },
    size: { control: "select", options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"] },
  },
};
export default meta;

type Story = StoryObj<typeof SketchText>;

export const Body: Story = {
  args: { variant: "body", children: "Shoppers describe the stone they want in their own words." },
};

const SAMPLES: [SketchTextVariant, string][] = [
  ["label", "For jewellers on WooCommerce"],
  ["display", "Your diamond search, in plain English"],
  ["title", "Three picks, not three hundred rows"],
  ["heading", "Best value"],
  ["lead", "Shoppers say what they want. The page answers with the three stones that fit best."],
  ["body", "Every pick names its reason, so a shopper can see why it was chosen and compare it with the others."],
  ["caption", "From £199 a month, plus a one-off setup."],
  ["note", "the button stays pinned once the hero scrolls away"],
];

/** Every style, in the order a page usually uses them. */
export const AllStyles: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[5], maxWidth: 560 }}>
      {SAMPLES.map(([variant, text]) => (
        <div key={variant} style={{ display: "grid", gap: space[1] }}>
          <SketchText variant="caption" as="span">
            {variant}
          </SketchText>
          <SketchText variant={variant} as={variant === "display" || variant === "title" || variant === "heading" ? "div" : undefined}>
            {text}
          </SketchText>
        </div>
      ))}
    </div>
  ),
};

/**
 * A hero, built by hand from the styles: the case the type scale's display steps exist for.
 * On a phone the display style sits at its default size; on a wide screen it steps up to "6xl".
 */
export const Hero: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4], maxWidth: 640 }}>
      <SketchText variant="label">For jewellers on WooCommerce</SketchText>
      <SketchText variant="display" size="6xl">
        Your diamond search, in plain English
      </SketchText>
      <SketchText variant="lead">
        Shoppers describe the stone they want. Your page answers with the three that fit best, and says why.
      </SketchText>
      <SketchButtonGroup>
        <SketchButton variant="primary">Request a founding place</SketchButton>
        <SketchButton>See it work</SketchButton>
      </SketchButtonGroup>
      <SketchText variant="caption">From £199 a month · £499 setup</SketchText>
    </div>
  ),
};

/** The same headline at each step it is meant to take, phone to wide screen. */
export const DisplaySteps: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4] }}>
      {(["3xl", "4xl", "5xl", "6xl"] as const).map((size) => (
        <div key={size} style={{ display: "grid", gap: space[1] }}>
          <SketchText variant="caption" as="span">
            display · {size}
          </SketchText>
          <SketchText variant="display" size={size} as="div">
            Brought to life
          </SketchText>
        </div>
      ))}
    </div>
  ),
};
