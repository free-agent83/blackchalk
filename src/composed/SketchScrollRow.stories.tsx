import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef } from "react";
import { SketchScrollRow } from "./SketchScrollRow";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchScrollRow> = {
  title: "Composed/SketchScrollRow",
  component: SketchScrollRow,
};
export default meta;

type Story = StoryObj<typeof SketchScrollRow>;

const TEMPLATES = ["Roadmap", "Sprint", "Retro", "Standup", "Kanban", "Backlog", "Launch", "Hiring", "Budget", "OKRs", "Research", "Handbook"];

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <SketchScrollRow>
        {TEMPLATES.map((name) => (
          <div key={name} style={{ marginRight: space[3] }}>
            {/* whiteSpace:nowrap keeps every card a single line so the row is a
                uniform height — otherwise two-digit labels wrap and the taller
                cards make the scroll region (and its focus halo) overhang the
                shorter ones. */}
            <SketchCard style={{ width: 120, padding: space[6], textAlign: "center", whiteSpace: "nowrap" }}>
              {name}
            </SketchCard>
          </div>
        ))}
      </SketchScrollRow>
    </div>
  ),
};

/**
 * Full-bleed carousel: the row breaks out to the full viewport width (the consumer's
 * `100vw` wrapper below) and items spill off BOTH edges with no fade mask — a leading
 * peek ahead and a trailing peek behind. Pre-scrolled here so both peeks show at once.
 */
export const FullBleed: Story = {
  render: () => {
    const Demo = () => {
      const ref = useRef<HTMLDivElement | null>(null);
      useEffect(() => {
        // Start mid-scroll so the story shows spill at BOTH edges simultaneously.
        if (ref.current) ref.current.scrollLeft = 260;
      }, []);
      return (
        // Viewport-breakout wrapper is the CONSUMER's job (see the prop doc): escape
        // any padded container out to the full viewport width.
        <div style={{ width: "100vw", position: "relative", left: "50%", marginLeft: "-50vw" }}>
          <SketchScrollRow fullBleed ref={ref} aria-label="Full-bleed carousel">
            {[...TEMPLATES, "Q1 goals", "Q2 goals", "Q3 goals", "Q4 goals"].map((name, i) => (
              <div key={name} style={{ marginRight: space[3], marginLeft: i === 0 ? 0 : undefined }}>
                <SketchCard style={{ width: 160, padding: space[8], textAlign: "center", whiteSpace: "nowrap" }}>
                  {name}
                </SketchCard>
              </div>
            ))}
          </SketchScrollRow>
        </div>
      );
    };
    return <Demo />;
  },
};
