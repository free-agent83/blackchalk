/**
 * Hover/focus-triggered floating text callout beside its trigger child, linked to it via
 * `aria-describedby`. It shows after a short hover delay or at once on keyboard focus, hides on
 * leave, blur, Escape or a click, and flips to the other side when there is no room; it never runs
 * off the screen: it shifts to stay in view and wraps its text to the room left.
 * `content` is the tooltip text; `children` is the single trigger element it wraps (it gets
 * the ref and handlers, so use a SketchButton or another element that forwards them; text or
 * a fragment is wrapped in a focusable span).
 *
 *   <SketchTooltip content="Saves your changes" side="bottom"><SketchButton>Save</SketchButton></SketchTooltip>
 *
 * Wrap a screen in `SketchTooltipProvider` to set one delay for every tooltip and to skip the
 * delay when moving between neighbours; without it each tooltip brings its own.
 * Not for a persistent or timed notification (SketchAlert, SketchToast), nor for anything
 * interactive (SketchPopover).
 */
import { createContext, forwardRef, isValidElement, useContext, useMemo, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { Tooltip } from "../_behaviour";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, fills, roughness, space, strokes, typography } from "../tokens";

const InProviderContext = createContext(false);

export interface SketchTooltipProviderProps {
  /** Milliseconds a hover waits before a tooltip opens. Default 400. */
  delayDuration?: number;
  /** After one tooltip, how long moving to another opens it at once. Default 300. */
  skipDelayDuration?: number;
  children?: ReactNode;
}

export const SketchTooltipProvider = ({ delayDuration = 400, skipDelayDuration = 300, children }: SketchTooltipProviderProps) => (
  <InProviderContext.Provider value>
    <Tooltip.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration}>
      {children}
    </Tooltip.Provider>
  </InProviderContext.Provider>
);

export interface SketchTooltipProps extends Omit<ComponentPropsWithoutRef<"div">, "content" | "dir"> {
  /** The tooltip text. */
  content: ReactNode;
  /** The trigger. */
  children: ReactNode;
  /** Which side of the trigger to show on. It flips when there is no room. Default "top". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment against the trigger. Default "center". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and tooltip, in px. Default 12, clear of the drawn outlines on both. */
  sideOffset?: number;
  /** Hover delay in ms. Default 400, or the provider's. */
  delayDuration?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

/** The callout: an inked box drawn behind paper-coloured text. */
const Callout = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(function Callout({ style, children, ...rest }, ref) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      drawnRect(rc, w, h, {
        fill: fills.strong,
        line: { roughness: roughness.interactive, stroke: colors.fg, strokeWidth: strokes.surface },
      }),
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <div
      ref={setRef}
      {...rest}
      style={{
        position: "relative",
        boxSizing: "border-box",
        padding: `${space[1.5]} ${space[3]}`,
        // Never wider than the room left on screen (but never a sliver either), and long text
        // wraps, even a word with no break in it, instead of running past the edge.
        width: "max-content",
        maxWidth: "min(24rem, max(8rem, var(--radix-tooltip-content-available-width, 24rem)))",
        overflowWrap: "anywhere",
        fontFamily: typography.fontFamily,
        fontSize: typography.size.sm,
        lineHeight: typography.leading.snug,
        color: colors.bg,
        zIndex: floatingZIndex,
        ...style,
      }}
    >
      <svg {...svgProps} />
      <span style={{ position: "relative" }}>{children}</span>
    </div>
  );
});

/* @__PURE__ */
export const SketchTooltip = forwardRef<HTMLDivElement, SketchTooltipProps>(function SketchTooltip(
  {
    content,
    children,
    side = "top",
    align = "center",
    sideOffset = 12,
    delayDuration,
    open,
    defaultOpen,
    onOpenChange,
    container,
    ...rest
  },
  ref,
) {
  const inProvider = useContext(InProviderContext);
  const target = useResolvedPortalContainer(container);
  const tip = (
    <Tooltip.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} delayDuration={delayDuration}>
      <Tooltip.Trigger asChild>
        {isValidElement(children) ? (
          (children as ReactElement)
        ) : (
          <span tabIndex={0} style={{ display: "inline-block" }}>
            {children}
          </span>
        )}
      </Tooltip.Trigger>
      <Tooltip.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <Tooltip.Content
            asChild
            side={side}
            align={align}
            sideOffset={sideOffset}
            avoidCollisions
            collisionPadding={8}
            sticky="always"
            aria-label={typeof content === "string" ? content : undefined}
          >
            <Callout ref={ref} {...rest}>
              {content}
            </Callout>
          </Tooltip.Content>
        </PortalThemeScope>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
  return inProvider ? tip : <Tooltip.Provider delayDuration={400} skipDelayDuration={300}>{tip}</Tooltip.Provider>;
});
