/**
 * Step-progress indicator: numbered or dot nodes joined by sketched connectors, driven by a
 * `currentStep` index with no change handler. Each step is a list item marked
 * `data-state="complete" | "active" | "inactive"`, and the current one `aria-current="step"`.
 * Not for a percentage or value bar, use SketchProgress instead.
 * `steps` is required; `orientation` ("horizontal" or "vertical") and `nodeContent` ("number" or "dot") control layout and node style.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import type { RoughSVG } from "roughjs/bin/svg";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";

export interface SketchStepperStep {
  label: string;
  sublabel?: string;
}

export type SketchStepperOrientation = "horizontal" | "vertical";

export interface SketchStepperProps extends ComponentPropsWithoutRef<"div"> {
  steps: SketchStepperStep[];
  /** Zero-based index of the current step. Steps before it are complete. Default 0. */
  currentStep?: number;
  orientation?: SketchStepperOrientation;
  nodeContent?: "dot" | "number";
}

const NODE_R = 14;
// A vertical step's row: tall enough that the joint between two nodes reads as a line, not a
// notch, and each node sits level with the middle of its label block.
const ROW_HEIGHT = 72;
const HORIZONTAL_HEIGHT = 56;

const stateOf = (i: number, current: number) => (i < current ? "complete" : i === current ? "active" : "inactive");

/** One node: its circle, then a number or a dot inside it. Even, quiet circles: complete is a
 *  solid ink disc, the current step is paper with a bold ink line, the rest a muted line. */
function drawNode(rc: RoughSVG, cx: number, cy: number, i: number, currentStep: number, nodeContent: "dot" | "number"): SVGElement[] {
  const out: SVGElement[] = [];
  const solid = i < currentStep;
  const active = i === currentStep;
  const stroke = i <= currentStep ? colors.fg : colors.muted;
  // The fill sits under the line and wobbles less, so no halo shows past the stroke.
  out.push(rc.circle(cx, cy, NODE_R * 2, fillUnder(solid ? fills.strong : colors.bg, roughness.fine)));
  out.push(
    rc.circle(cx, cy, NODE_R * 2, {
      stroke,
      strokeWidth: active ? strokes.bold : strokes.interactive,
      fill: "none",
      roughness: roughness.fine,
    }),
  );
  const ink = solid ? colors.bg : stroke;
  if (nodeContent === "number") {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", String(cx));
    text.setAttribute("y", String(cy + 5));
    text.setAttribute("text-anchor", "middle");
    // SVG attribute values don't resolve CSS vars: set via style so --sketch-font cascades.
    text.style.fontFamily = "var(--sketch-font)";
    text.style.fontSize = typography.size.xs;
    text.setAttribute("fill", ink);
    text.textContent = String(i + 1);
    out.push(text);
  } else {
    const dotR = 5;
    out.push(rc.circle(cx, cy, dotR * 2, { stroke: ink, strokeWidth: strokes.surface, fill: ink, fillStyle: "solid", roughness: roughness.fine }));
  }
  return out;
}

/** A joint between two nodes: ink once the step it leaves is complete, a firm grey line until then. */
const connector = (rc: RoughSVG, x1: number, y1: number, x2: number, y2: number, done: boolean) =>
  rc.line(x1, y1, x2, y2, { stroke: done ? colors.fg : colors.muted, strokeWidth: strokes.interactive, roughness: roughness.surface });

/* @__PURE__ */
export const SketchStepper = forwardRef<HTMLDivElement, SketchStepperProps>(function SketchStepper(
  { steps, currentStep = 0, orientation = "horizontal", nodeContent = "number", className, style, ...rest },
  ref,
) {
  const vertical = orientation === "vertical";

  // The nodes are drawn into one svg laid over the top (horizontal) or left (vertical) of the
  // component's own box, whose measured width drives the spacing.
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      const els: SVGElement[] = [];
      if (vertical) {
        const cx = NODE_R + 4;
        steps.forEach((_, i) => {
          const cy = i * ROW_HEIGHT + ROW_HEIGHT / 2;
          if (i < steps.length - 1) {
            els.push(connector(rc, cx, cy + NODE_R + 1, cx, cy + ROW_HEIGHT - NODE_R - 1, i < currentStep));
          }
          els.push(...drawNode(rc, cx, cy, i, currentStep, nodeContent));
        });
      } else {
        const cy = NODE_R + 4;
        const spacing = steps.length > 1 ? (w - NODE_R * 2 - 20) / (steps.length - 1) : 0;
        steps.forEach((_, i) => {
          const cx = NODE_R + 10 + i * spacing;
          if (i < steps.length - 1) els.push(connector(rc, cx + NODE_R + 1, cy, cx + spacing - NODE_R - 1, cy, i < currentStep));
          els.push(...drawNode(rc, cx, cy, i, currentStep, nodeContent));
        });
      }
      return els;
    },
    [steps, currentStep, nodeContent, vertical],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const labelStyle = (i: number): CSSProperties => ({
    fontSize: vertical ? typography.size.sm : typography.size.xs,
    color: i <= currentStep ? colors.fg : colors.muted,
    fontWeight: i === currentStep ? 700 : 400,
  });

  return (
    <div
      ref={setRef}
      role="group"
      aria-label="Progress"
      data-orientation={orientation}
      className={className}
      {...rest}
      style={{ position: "relative", fontFamily: "inherit", width: vertical ? undefined : "100%", maxWidth: "100%", display: vertical ? "flex" : undefined, ...style }}
    >
      <svg {...svgProps} style={{ ...svgProps.style, maxWidth: "100%" }} />
      {/* A spacer holds the room the drawn nodes take, since the svg is laid over the box. */}
      <div aria-hidden="true" style={vertical ? { width: NODE_R * 2 + 8, flexShrink: 0 } : { height: HORIZONTAL_HEIGHT }} />
      {/* Labels in equal flex cells that sum to 100% width, so they can never overflow. The end
          labels align to their edges to track the end nodes; middle labels centre. */}
      <div role="list" style={vertical ? { display: "flex", flexDirection: "column" } : { display: "flex", width: "100%" }}>
        {steps.map((step, i) => (
          <div
            key={i}
            role="listitem"
            aria-current={i === currentStep ? "step" : undefined}
            data-state={stateOf(i, currentStep)}
            style={
              vertical
                ? { height: ROW_HEIGHT, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: space[5] }
                : { flex: "1 1 0", minWidth: 0, textAlign: i === 0 ? "left" : i === steps.length - 1 ? "right" : "center" }
            }
          >
            <div
              style={{
                ...labelStyle(i),
                ...(vertical ? {} : { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }),
              }}
            >
              {step.label}
            </div>
            {step.sublabel && (
              <div style={{ fontSize: typography.size.xs, color: colors.muted, marginTop: space[0.5] }}>{step.sublabel}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});
