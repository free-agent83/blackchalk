import { motion } from "motion/react";
import { fills } from "../tokens";

interface SketchSkeletonProps {
  width?: number | string;
  height?: number | string;
  /** Render N stacked text-line bars (last one shorter). */
  lines?: number;
  style?: React.CSSProperties;
}

// Subtle monochrome pulse. Flat faint blocks (no border / radius — stays within
// the hand-drawn, no-rounded-corners rules) standing in for loading content.
const PULSE = {
  animate: { opacity: [0.5, 0.85, 0.5] },
  transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const },
};

const blockStyle = (w: number | string, h: number | string): React.CSSProperties => ({
  display: "block",
  background: fills.faint,
  width: w,
  height: h,
});

export const SketchSkeleton = ({ width, height = 16, lines, style }: SketchSkeletonProps) => {
  if (lines && lines > 1) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: width ?? "100%", ...style }}>
        {Array.from({ length: lines }).map((_, i) => (
          <motion.div key={i} {...PULSE} style={blockStyle(i === lines - 1 ? "70%" : "100%", height)} />
        ))}
      </div>
    );
  }
  return <motion.div {...PULSE} style={{ ...blockStyle(width ?? "100%", height), ...style }} />;
};
