import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPhoneFrame } from "./SketchPhoneFrame";
import { SketchText } from "../primitives/SketchText";
import { SketchButton } from "../primitives/SketchButton";
import { SketchCard } from "../primitives/SketchCard";
import { SketchSearchInput } from "../primitives/SketchSearchInput";
import { SketchBadge } from "../composed/SketchBadge";
import { SketchDrawer } from "../composed/SketchDrawer";
import { SketchFilterBar } from "../ecommerce/SketchFilterBar";
import { space } from "../tokens";

const meta: Meta<typeof SketchPhoneFrame> = {
  title: "Layout/SketchPhoneFrame",
  component: SketchPhoneFrame,
};
export default meta;

type Story = StoryObj<typeof SketchPhoneFrame>;

const Screen = () => (
  <div style={{ display: "grid", gap: space[3] }}>
    <SketchText variant="label">Concept shop · demo stones</SketchText>
    <SketchText variant="heading" as="p">A sparkly round, about 1.5 carats</SketchText>
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[1.5] }}>
      <SketchBadge>Round</SketchBadge>
      <SketchBadge>1.35–1.65 ct</SketchBadge>
      <SketchBadge>Under $7,000</SketchBadge>
    </div>
    <SketchText variant="title" size="xl" as="p">3 of 39 stones fit your brief</SketchText>
    {[["Biggest for your money", "★ 93 · 1.61 ct · G · VS1"], ["Best value", "★ 95 · 1.48 ct · D · VS2"], ["Best overall", "★ 96 · 1.50 ct · E · VS1"]].map(([t, s]) => (
      <SketchCard key={t} block>
        <SketchText variant="heading" size="md" as="p">{t}</SketchText>
        <SketchText variant="caption" size="xs">{s}</SketchText>
      </SketchCard>
    ))}
  </div>
);

/** A phone screen at its usual 390 × 844. */
export const Default: Story = {
  render: () => (
    <SketchPhoneFrame aria-label="Phone">
      <Screen />
    </SketchPhoneFrame>
  ),
};

/**
 * A bottom sheet opened inside the phone slides up the phone's screen, not the page: the frame
 * is the portal target for every overlay inside it.
 */
export const WithBottomSheet: Story = {
  render: function WithBottomSheet() {
    const [open, setOpen] = useState(false);
    return (
      <SketchPhoneFrame aria-label="Phone with a filter sheet" height={700}>
        <div style={{ display: "grid", gap: space[3] }}>
          <SketchSearchInput aria-label="Describe your diamond" placeholder="A sparkly round…" />
          <SketchButton variant="primary" onClick={() => setOpen(true)}>Filters</SketchButton>
          <Screen />
        </div>
        <SketchDrawer open={open} onClose={() => setOpen(false)} side="bottom" size={360} title="Filters" lockScroll={false}>
          <div style={{ display: "grid", gap: space[3], padding: space[4] }}>
            <SketchText variant="label">Shape</SketchText>
            <SketchFilterBar filters={[{ label: "Round", active: true }, { label: "Oval" }, { label: "Pear" }]} />
            <SketchButton variant="primary" onClick={() => setOpen(false)}>Show 39 stones</SketchButton>
          </div>
        </SketchDrawer>
      </SketchPhoneFrame>
    );
  },
};

/** The same sheet, already open: it covers the phone's screen and nothing outside it. */
export const BottomSheetOpen: Story = {
  render: () => (
    <SketchPhoneFrame aria-label="Phone with an open filter sheet" height={700}>
      <Screen />
      <SketchDrawer defaultOpen side="bottom" size={320} title="Filters" lockScroll={false}>
        <div style={{ display: "grid", gap: space[3], padding: space[4] }}>
          <SketchText variant="label">Shape</SketchText>
          <SketchButton variant="primary">Show 39 stones</SketchButton>
        </div>
      </SketchDrawer>
    </SketchPhoneFrame>
  ),
};

/** `height="auto"` fits the content instead of a phone's height, for a short screen in a page. */
export const FitsContent: Story = {
  render: () => (
    <SketchPhoneFrame aria-label="Phone" width={320} height="auto">
      <SketchText variant="heading" as="p">You're on the list.</SketchText>
      <SketchText variant="body">We'll be in touch personally, by email or phone.</SketchText>
    </SketchPhoneFrame>
  ),
};
