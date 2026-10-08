import { useRef, useEffect, useState, type ReactNode, type MouseEventHandler } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export type ButtonVariant = "primary" | "secondary" | "tertiary";

interface SketchButtonProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  style?: React.CSSProperties;
  /** Override the default fills.faint background (e.g. pagination active page) */
  fill?: string;
  /** Accessible name — required for icon-only buttons. */
  "aria-label"?: string;
  /** e.g. "page" for the active pagination button. */
  "aria-current"?: React.AriaAttributes["aria-current"];
}

type VariantProps = Pick<
  SketchButtonProps,
  "children" | "disabled" | "onClick" | "className" | "style" | "fill" | "aria-label" | "aria-current"
>;

// ---------------------------------------------------------------------------
// Primary — rough.js solid fill on a real <button> for full a11y
// ---------------------------------------------------------------------------
function PrimaryButton({
  children,
  disabled,
  onClick,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
}: VariantProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    const fillRect = rc.rectangle(2, 2, size.w - 4, size.h - 4, {
      roughness: roughness.interactive,
      fill: fills.strong,
      fillStyle: "solid",
      stroke: "none",
      strokeWidth: 0,
    });
    svg.appendChild(fillRect);
    const outline = rc.rectangle(2, 2, size.w - 4, size.h - 4, {
      roughness: roughness.interactive,
      fill: "none",
      stroke: colors.fg,
      strokeWidth: strokes.interactive,
    });
    svg.appendChild(outline);
  }, [size.w, size.h]);

  return (
    // eslint-disable-next-line no-restricted-syntax
    <button
      ref={containerRef}
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={`sketch-interactive sketch-btn-primary sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        cursor: disabled ? "default" : "pointer",
        border: "none",
        background: "none",
        padding: 0,
        fontFamily: "inherit",
        fontSize: typography.size.xs,
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={size.w || 0}
        height={size.h || 0}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      {!disabled && <SketchFocusHalo overhang={3} />}
      <div
        style={{
          position: "relative",
          padding: `${space[2.5]} ${space[4]}`,
          textTransform: "uppercase",
          color: colors.bg,
          fontWeight: 700,
          textAlign: "center",
          userSelect: "none",
          whiteSpace: "nowrap",
          opacity: disabled ? 0.45 : 1,
        }}
      >
        {children}
      </div>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Secondary — rough.js hand-drawn outline + faint fill on a real <button>
// ---------------------------------------------------------------------------
function SecondaryButton({
  children,
  disabled,
  onClick,
  className,
  style,
  fill,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
}: VariantProps) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(rc.rectangle(2, 2, size.w - 4, size.h - 4, {
      roughness: roughness.interactive,
      fill: fill ?? fills.faint,
      fillStyle: "solid",
      stroke: "none",
      strokeWidth: 0,
    }));
    svg.appendChild(rc.rectangle(2, 2, size.w - 4, size.h - 4, {
      roughness: roughness.interactive,
      fill: "none",
      stroke: disabled ? colors.border : colors.fg,
      strokeWidth: strokes.interactive,
    }));
  }, [size.w, size.h, fill, disabled]);

  return (
    // eslint-disable-next-line no-restricted-syntax
    <button
      ref={containerRef}
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={`sketch-interactive sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        cursor: disabled ? "default" : "pointer",
        border: "none",
        background: "none",
        padding: 0,
        fontFamily: "inherit",
        fontSize: typography.size.xs,
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={size.w || 0}
        height={size.h || 0}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      {!disabled && <SketchFocusHalo overhang={3} />}
      <div
        style={{
          position: "relative",
          padding: `${space[2.5]} ${space[4]}`,
          textTransform: "uppercase",
          color: colors.fg,
          fontWeight: 700,
          textAlign: "center",
          userSelect: "none",
          whiteSpace: "nowrap",
          opacity: disabled ? 0.45 : 1,
        }}
      >
        {children}
      </div>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Tertiary — text only, no fill, no border
// ---------------------------------------------------------------------------
function TertiaryButton({
  children,
  disabled,
  onClick,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
}: VariantProps) {
  return (
    // eslint-disable-next-line no-restricted-syntax
    <button
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={`sketch-interactive sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        cursor: disabled ? "default" : "pointer",
        border: "none",
        background: "none",
        padding: `${space[2.5]} ${space[4]}`,
        fontFamily: "inherit",
        fontSize: typography.size.xs,
        textTransform: "uppercase",
        color: colors.fg,
        fontWeight: 700,
        textAlign: "center",
        userSelect: "none",
        whiteSpace: "nowrap",
        ...(disabled ? { opacity: 0.45 } : {}),
        ...style,
      }}
    >
      {!disabled && <SketchFocusHalo overhang={2} />}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export const SketchButton = ({
  variant = "secondary",
  ...props
}: SketchButtonProps) => {
  if (variant === "primary") return <PrimaryButton {...props} />;
  if (variant === "tertiary") return <TertiaryButton {...props} />;
  return <SecondaryButton {...props} />;
};

