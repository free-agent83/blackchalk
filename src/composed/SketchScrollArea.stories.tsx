import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchScrollArea } from "./SketchScrollArea";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchScrollArea> = {
  title: "Composed/SketchScrollArea",
  component: SketchScrollArea,
};
export default meta;
type Story = StoryObj<typeof SketchScrollArea>;

const EVENTS = [
  "Nightly export finished",
  "Maya invited two teammates",
  "Billing plan changed to Team",
  "API key rotated",
  "Backup completed",
  "Webhook delivery retried",
  "New project: Website refresh",
  "Weekly report sent",
  "Sam joined the workspace",
  "Storage at 80% of the limit",
];
const rows = Array.from({ length: 20 }, (_, i) => {
  const minutes = 9 * 60 + 5 + i * 17;
  const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return `${time}  ${EVENTS[i % EVENTS.length]}`;
});

export const Vertical: Story = {
  render: () => (
    <SketchScrollArea aria-label="Activity log" style={{ maxWidth: 360, height: 220 }}>
      {rows.map((row) => (
        <SketchText key={row} variant="body">
          {row}
        </SketchText>
      ))}
    </SketchScrollArea>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <SketchScrollArea orientation="horizontal" aria-label="Months" style={{ maxWidth: 360 }}>
      <div style={{ display: "flex", gap: space[4], width: "max-content" }}>
        {["January", "February", "March", "April", "May", "June", "July", "August"].map((month) => (
          <SketchText key={month} variant="heading">
            {month}
          </SketchText>
        ))}
      </div>
    </SketchScrollArea>
  ),
};

export const Both: Story = {
  render: () => (
    <SketchScrollArea orientation="both" aria-label="Wide log" style={{ maxWidth: 320, maxHeight: 200 }}>
      <div style={{ width: 640 }}>
        {rows.map((row) => (
          <SketchText key={row} variant="body" style={{ whiteSpace: "nowrap" }}>
            {row}, recorded by the audit log with the full request details
          </SketchText>
        ))}
      </div>
    </SketchScrollArea>
  ),
};
