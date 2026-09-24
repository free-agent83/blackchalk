import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchSettingsLayoutProps {
  nav: ReactNode;
  children: ReactNode;
  navWidth?: number;
}

export const SketchSettingsLayout = ({
  nav,
  children,
  navWidth = 220,
}: SketchSettingsLayoutProps) => {
  // flex-wrap so nav + content sit side-by-side on wide screens (content takes
  // the slack via the large flex-grow, nav stays ~navWidth) and STACK on narrow
  // ones — each takes a full row once the container can't fit nav + content.
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: space[8],
        alignItems: "flex-start",
      }}
    >
      <div style={{ flex: `1 1 ${navWidth}px`, minWidth: 0 }}>{nav}</div>
      <div style={{ flex: "999 1 320px", minWidth: 0 }}>{children}</div>
    </div>
  );
};
