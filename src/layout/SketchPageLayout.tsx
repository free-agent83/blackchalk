import type { ReactNode } from "react";

interface SketchPageLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export const SketchPageLayout = ({ header, children }: SketchPageLayoutProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {header && <div>{header}</div>}
      <div style={{ paddingBottom: 80 }}>
        {children}
      </div>
    </div>
  );
};
