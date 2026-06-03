import type { ReactNode } from "react";

interface SketchAppShellProps {
  sidebar?: ReactNode;
  topBar?: ReactNode;
  children: ReactNode;
}

// No background — lets the global dotted-grid paper texture (set on
// html/body/#root in index.css) show through the entire app.
export const SketchAppShell = ({ sidebar, topBar, children }: SketchAppShellProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
      }}
    >
      {topBar && <div style={{ flexShrink: 0 }}>{topBar}</div>}
      <div style={{ display: "flex", alignItems: "stretch" }}>
        {sidebar && <div style={{ flexShrink: 0 }}>{sidebar}</div>}
        <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
};
