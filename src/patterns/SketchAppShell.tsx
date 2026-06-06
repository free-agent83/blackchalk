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
      {/* flex-wrap: sidebar + content side-by-side on wide screens, stacked on
          narrow ones (content wraps below the sidebar once they can't both fit). */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch" }}>
        {sidebar && <div style={{ flex: "1 1 220px", minWidth: 0 }}>{sidebar}</div>}
        <main style={{ flex: "999 1 320px", minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
};
