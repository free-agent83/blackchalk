import { useRef, useEffect, useState } from "react";
import { motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { fills, roughness, space } from "../tokens";

interface SketchSkeletonProps {
  width?: number | string;
  height?: number | string;
  /** Render N stacked text-line bars (last one shorter). */
  lines?: number;
  style?: React.CSSProperties;
}

const PULSE = {
  animate: { opacity: [0.5, 0.85, 0.5] },
  transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const },
};

const SketchBlock = ({
  width,
  height,
  style,
}: {
  width: number | string;
  height: number | string;
  style?: React.CSSProperties;
}) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;
    const measure = () => setSize({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.loose,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: "none",
      })
    );
  }, [size]);

  return (
    <motion.div
      ref={blockRef}
      {...PULSE}
      style={{ position: "relative", display: "block", width, height, ...style }}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
    </motion.div>
  );
};

export const SketchSkeleton = ({ width, height = 16, lines, style }: SketchSkeletonProps) => {
  if (lines && lines > 1) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: space[2], width: width ?? "100%", ...style }}>
        {Array.from({ length: lines }).map((_, i) => (
          <SketchBlock key={i} width={i === lines - 1 ? "70%" : "100%"} height={height} />
        ))}
      </div>
    );
  }
  return <SketchBlock width={width ?? "100%"} height={height} style={style} />;
};
