import type { ReactNode } from "react";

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
  return (
    <div
      style={{
        display: "flex",
        gap: 32,
        alignItems: "flex-start",
      }}
    >
      <div style={{ width: navWidth, flexShrink: 0 }}>{nav}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
};
