/**
 * Step-progress indicator: numbered or dot nodes joined by sketched connectors, driven by a `currentStep` prop with no change handler.
 * Not for a percentage or value bar, use SketchProgress instead.
 * `steps` is required; `orientation` ("horizontal" or "vertical") and `nodeContent` ("number" or "dot") control layout and node style.
 */
import { useEffect, useRef, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";

export interface SketchStepperStep {
  label: string;
  sublabel?: string;
}

interface SketchStepperProps {
  steps: SketchStepperStep[];
  currentStep?: number;
  orientation?: "horizontal" | "vertical";
  nodeContent?: "dot" | "number";
  style?: React.CSSProperties;
}

const NODE_R = 14;

function useContainerSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize({
        width: Math.round(entry.contentRect.width),
        height: Math.round(entry.contentRect.height),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return size;
}

function nodeFill(index: number, currentStep: number) {
  if (index < currentStep) return { fill: fills.strong, stroke: colors.fg };
  if (index === currentStep) return { fill: fills.mid, stroke: colors.fg };
  return { fill: colors.bg, stroke: colors.border };
}

export const SketchStepper = ({
  steps,
  currentStep = 0,
  orientation = "horizontal",
  nodeContent = "number",
  style,
}: SketchStepperProps) => {
  return orientation === "vertical" ? (
    <SketchStepperVertical
      steps={steps}
      currentStep={currentStep}
      nodeContent={nodeContent}
      style={style}
    />
  ) : (
    <SketchStepperHorizontal
      steps={steps}
      currentStep={currentStep}
      nodeContent={nodeContent}
      style={style}
    />
  );
};

// ─── Horizontal ──────────────────────────────────────────────────────────────

function SketchStepperHorizontal({
  steps,
  currentStep,
  nodeContent,
  style,
}: Required<Omit<SketchStepperProps, "orientation" | "style">> & { style?: React.CSSProperties }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { width: containerWidth } = useContainerSize(containerRef);

  const svgHeight = 56;
  const cy = NODE_R + 4;
  const stepSpacing = containerWidth > 0
    ? (containerWidth - NODE_R * 2 - 20) / (steps.length - 1)
    : 120;
  const svgWidth = containerWidth > 0
    ? containerWidth
    : (steps.length - 1) * 120 + NODE_R * 2 + 20;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || containerWidth === 0) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg);

    steps.forEach((_, i) => {
      const cx = NODE_R + 10 + i * stepSpacing;

      if (i < steps.length - 1) {
        const nextCx = NODE_R + 10 + (i + 1) * stepSpacing;
        svg.appendChild(rc.line(
          cx + NODE_R + 4, cy,
          nextCx - NODE_R - 4, cy,
          { stroke: colors.border, strokeWidth: strokes.surface, roughness: roughness.surface }
        ));
      }

      const { fill, stroke } = nodeFill(i, currentStep);
      svg.appendChild(rc.circle(cx, cy, NODE_R * 2, {
        stroke, strokeWidth: strokes.interactive,
        fill, fillStyle: "solid", roughness: roughness.interactive,
      }));

      if (nodeContent === "number") {
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", String(cx));
        text.setAttribute("y", String(cy + 5));
        text.setAttribute("text-anchor", "middle");
        // SVG attribute values don't resolve CSS vars — set via style so
        // --sketch-font cascades through. Falls back to inherited body font.
        text.style.fontFamily = "var(--sketch-font)";
        text.style.fontSize = typography.size.xs;
        text.setAttribute("fill", i < currentStep ? colors.bg : colors.fg);
        text.textContent = String(i + 1);
        svg.appendChild(text);
      } else {
        const dotR = 5;
        svg.appendChild(rc.circle(cx, cy, dotR * 2, {
          stroke: i < currentStep ? colors.bg : stroke,
          strokeWidth: strokes.surface,
          fill: i < currentStep ? colors.bg : stroke,
          fillStyle: "solid",
          roughness: roughness.fine,
        }));
      }
    });
  }, [steps, currentStep, containerWidth, stepSpacing, nodeContent]);

  // Labels: equal flex cells that sum to width:100% (so they can NEVER overflow,
  // regardless of step count — the old `width:stepSpacing` row summed to
  // n×stepSpacing and blew past the container). End labels align to their edges
  // to track the end nodes; middle labels center. maxWidth:100% on the SVG keeps
  // it from overflowing before the ResizeObserver settles its width.
  return (
    <div ref={containerRef} role="group" aria-label="Progress" style={{ fontFamily: "inherit", width: "100%", maxWidth: "100%", ...style }}>
      <svg ref={svgRef} width={svgWidth} height={svgHeight} aria-hidden="true" style={{ display: "block", maxWidth: "100%" }} />
      <div role="list" style={{ display: "flex", width: "100%" }}>
        {steps.map((step, i) => (
          <div
            key={i}
            role="listitem"
            aria-current={i === currentStep ? "step" : undefined}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              textAlign: i === 0 ? "left" : i === steps.length - 1 ? "right" : "center",
            }}
          >
            <div style={{
              fontSize: typography.size.xs,
              color: i <= currentStep ? colors.fg : colors.muted,
              fontWeight: i === currentStep ? 700 : 400,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}>
              {step.label}
            </div>
            {step.sublabel && (
              <div style={{ fontSize: typography.size.xs, color: colors.muted, marginTop: space[0.5] }}>
                {step.sublabel}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Vertical ────────────────────────────────────────────────────────────────

const ROW_HEIGHT = 56;

function SketchStepperVertical({
  steps,
  currentStep,
  nodeContent,
  style,
}: Required<Omit<SketchStepperProps, "orientation" | "style">> & { style?: React.CSSProperties }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const svgWidth = NODE_R * 2 + 8;
  const svgHeight = steps.length * ROW_HEIGHT;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg);
    const cx = NODE_R + 4;

    steps.forEach((_, i) => {
      const cy = i * ROW_HEIGHT + NODE_R + 8;

      if (i < steps.length - 1) {
        const nextCy = (i + 1) * ROW_HEIGHT + NODE_R + 8;
        svg.appendChild(rc.line(
          cx, cy + NODE_R + 4,
          cx, nextCy - NODE_R - 4,
          { stroke: colors.border, strokeWidth: strokes.surface, roughness: roughness.surface }
        ));
      }

      const { fill, stroke } = nodeFill(i, currentStep);
      svg.appendChild(rc.circle(cx, cy, NODE_R * 2, {
        stroke, strokeWidth: strokes.interactive,
        fill, fillStyle: "solid", roughness: roughness.interactive,
      }));

      if (nodeContent === "number") {
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", String(cx));
        text.setAttribute("y", String(cy + 5));
        text.setAttribute("text-anchor", "middle");
        // SVG attribute values don't resolve CSS vars — set via style so
        // --sketch-font cascades through. Falls back to inherited body font.
        text.style.fontFamily = "var(--sketch-font)";
        text.style.fontSize = typography.size.xs;
        text.setAttribute("fill", i < currentStep ? colors.bg : colors.fg);
        text.textContent = String(i + 1);
        svg.appendChild(text);
      } else {
        const dotR = 5;
        svg.appendChild(rc.circle(cx, cy, dotR * 2, {
          stroke: i < currentStep ? colors.bg : stroke,
          strokeWidth: strokes.surface,
          fill: i < currentStep ? colors.bg : stroke,
          fillStyle: "solid",
          roughness: roughness.fine,
        }));
      }
    });
  }, [steps, currentStep, nodeContent]);

  return (
    <div role="group" aria-label="Progress" style={{ display: "flex", fontFamily: "inherit", ...style }}>
      <svg ref={svgRef} width={svgWidth} height={svgHeight} aria-hidden="true" style={{ flexShrink: 0 }} />
      <div role="list" style={{ display: "flex", flexDirection: "column" }}>
        {steps.map((step, i) => (
          <div
            key={i}
            role="listitem"
            aria-current={i === currentStep ? "step" : undefined}
            style={{
              height: ROW_HEIGHT,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              paddingLeft: space[3],
            }}
          >
            <div style={{
              fontSize: typography.size.sm,
              fontWeight: i === currentStep ? 700 : 400,
              color: i <= currentStep ? colors.fg : colors.muted,
            }}>
              {step.label}
            </div>
            {step.sublabel && (
              <div style={{ fontSize: typography.size.xs, color: colors.muted, marginTop: space[0.5] }}>
                {step.sublabel}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
