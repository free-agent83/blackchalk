import type { ReactNode } from "react";
import { motion } from "motion/react";
import { sketchSpring } from "../animations";
import { colors } from "../tokens";
import { SketchDivider } from "./SketchDivider";

interface SketchTabProps {
  active?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const SketchTab = ({ active, children, onClick, style }: SketchTabProps) => {
  return (
    <div
      role="tab"
      className="sketch-interactive"
      onClick={onClick}
      style={{
        flex: 1,
        textAlign: "center",
        cursor: "pointer",
        padding: "0.5rem 0.875rem",
        fontSize: "1.3rem",
        fontFamily: "inherit",
        fontWeight: active ? 700 : 400,
        color: active ? colors.fg : colors.muted,
        position: "relative",
        ...style,
      }}
    >
      <motion.span
        initial={false}
        animate={{ y: active ? -1 : 0, scale: active ? 1.03 : 1 }}
        transition={sketchSpring}
        style={{ display: "inline-block" }}
      >
        {children}
      </motion.span>
      {active && (
        <motion.div
          layoutId="sketch-tab-indicator"
          transition={sketchSpring}
          style={{
            position: "absolute",
            bottom: 0,
            left: "10%",
            width: "80%",
          }}
        >
          <SketchDivider style={{ display: "block", width: "100%" }} />
        </motion.div>
      )}
    </div>
  );
};
