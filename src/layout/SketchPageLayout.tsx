import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchPageLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export const SketchPageLayout = ({ header, children }: SketchPageLayoutProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {header && <div>{header}</div>}
      <div style={{ paddingBottom: space[20] }}>
        {children}
      </div>
    </div>
  );
};
