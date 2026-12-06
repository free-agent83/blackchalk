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
    <SketchText variant="label">Tasks · this week</SketchText>
    <SketchText variant="heading" as="p">Ship the onboarding flow</SketchText>
    <div style={{ display: "flex", flexWrap: "wrap", gap: space[1.5] }}>
      <SketchBadge>Design</SketchBadge>
      <SketchBadge>Due Friday</SketchBadge>
      <SketchBadge>High</SketchBadge>
    </div>
    <SketchText variant="title" size="xl" as="p">3 of 12 tasks left</SketchText>
    {[["Write the welcome email", "Copy · 2 comments"], ["Sketch the empty states", "Design · 1 comment"], ["Review the invite flow", "Product · no comments"]].map(([t, s]) => (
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
          <SketchSearchInput aria-label="Search tasks" placeholder="Search tasks…" />
          <SketchButton variant="primary" onClick={() => setOpen(true)}>Filters</SketchButton>
          <Screen />
        </div>
        <SketchDrawer open={open} onClose={() => setOpen(false)} side="bottom" size={360} title="Filters" lockScroll={false}>
          <div style={{ display: "grid", gap: space[3], padding: space[4] }}>
            <SketchText variant="label">Status</SketchText>
            <SketchFilterBar filters={[{ label: "Open", active: true }, { label: "In review" }, { label: "Done" }]} />
            <SketchButton variant="primary" onClick={() => setOpen(false)}>Show 12 tasks</SketchButton>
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
          <SketchText variant="label">Status</SketchText>
          <SketchButton variant="primary">Show 12 tasks</SketchButton>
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
