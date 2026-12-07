import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchDatePicker, type SketchDateRange } from "./SketchDatePicker";
import { SketchDateField, SketchDateRangeField } from "./SketchDateField";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchDatePicker> = {
  title: "Composed/SketchDatePicker",
  component: SketchDatePicker,
};
export default meta;
type Story = StoryObj<typeof SketchDatePicker>;

const d = (m: number, day: number) => new Date(2026, m, day);
const row = { display: "flex", flexWrap: "wrap", gap: space[6], alignItems: "flex-start" } as const;

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<Date | null>(d(11, 6));
    return <SketchDatePicker value={value} onValueChange={setValue} />;
  },
};

export const Range: Story = {
  render: () => {
    const [value, setValue] = useState<SketchDateRange>({ from: d(11, 8), to: d(11, 14) });
    const fmt = (date: Date | null | undefined) => (date ? date.toLocaleDateString("en", { month: "short", day: "numeric" }) : "…");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: space[3], alignItems: "flex-start" }}>
        <SketchDatePicker mode="range" value={value} onValueChange={setValue} />
        <SketchText variant="label">{`Selected: ${fmt(value?.from)} to ${fmt(value?.to)}`}</SketchText>
      </div>
    );
  },
};

export const LimitsAndDisabledDays: Story = {
  render: () => (
    <SketchDatePicker defaultValue={d(11, 10)} min={d(11, 5)} max={d(11, 25)} disabledDates={(date) => date.getDay() === 0 || date.getDay() === 6} />
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      <SketchDatePicker size="sm" defaultValue={d(11, 6)} />
      <SketchDatePicker size="md" defaultValue={d(11, 6)} />
      <SketchDatePicker size="lg" defaultValue={d(11, 6)} />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact">
      <SketchDatePicker defaultValue={d(11, 6)} />
    </div>
  ),
};

/* ------------------------------------------------------------------ the fields */

export const Field: Story = {
  render: () => {
    const [value, setValue] = useState<Date | null>(null);
    return (
      <div style={{ width: 280 }}>
        <SketchDateField value={value} onValueChange={setValue} aria-label="Due date" />
      </div>
    );
  },
};

export const RangeField: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchDateRangeField aria-label="Stay" defaultValue={{ from: d(11, 8), to: d(11, 14) }} />
    </div>
  ),
};

export const FieldSizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4], width: 300 }}>
      <SketchDateField size="sm" defaultValue={d(11, 6)} aria-label="Small" />
      <SketchDateField size="md" defaultValue={d(11, 6)} aria-label="Medium" />
      <SketchDateField size="lg" defaultValue={d(11, 6)} aria-label="Large" />
    </div>
  ),
};

export const FieldInvalid: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4], width: 300 }}>
      <SketchDateField invalid aria-label="Due date" />
      <SketchDateRangeField invalid aria-label="Stay" />
    </div>
  ),
};

export const FieldCompact: Story = {
  render: () => (
    <div data-density="compact" style={{ display: "flex", flexDirection: "column", gap: space[4], width: 320 }}>
      <SketchDateField defaultValue={d(11, 6)} aria-label="Due date" />
      <SketchDateRangeField defaultValue={{ from: d(11, 8), to: d(11, 14) }} aria-label="Stay" />
    </div>
  ),
};

/** Calendar open on load, for the visual sweep. */
export const FieldOpen: Story = {
  render: () => (
    <div style={{ width: 300, minHeight: 420 }}>
      <SketchDateField defaultOpen defaultValue={d(11, 6)} aria-label="Due date" />
    </div>
  ),
};

export const RangeFieldOpen: Story = {
  render: () => (
    <div style={{ width: 380, minHeight: 420 }}>
      <SketchDateRangeField defaultOpen defaultValue={{ from: d(11, 8), to: d(11, 14) }} aria-label="Stay" />
    </div>
  ),
};

/** Pinned to the bottom-right corner of the viewport: the calendar flips up and shifts to stay on screen. */
export const FieldAtTheEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ position: "fixed", right: space[2], bottom: space[2], width: 240 }}>
      <SketchDateField defaultOpen defaultValue={d(11, 6)} aria-label="Due date" />
    </div>
  ),
};
