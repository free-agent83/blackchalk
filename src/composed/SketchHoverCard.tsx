/**
 * A preview card that appears when a pointer rests on a trigger, or keyboard focus lands on it: a
 * person's profile behind their name, a page summary behind a link. Built from parts:
 *
 *   <SketchHoverCard>
 *     <SketchHoverCardTrigger><a href="/team/sam">Sam</a></SketchHoverCardTrigger>
 *     <SketchHoverCardContent>…</SketchHoverCardContent>
 *   </SketchHoverCard>
 *
 * It opens after a pause (`openDelay`), stays while the pointer is on the trigger or the card, and
 * closes on leave, blur or Escape. Focus never moves into it, touch screens do not open it and
 * screen readers are not told about it, so it may only preview what the trigger leads to: put no
 * action or fact in it that is not reachable another way.
 * Not for a one-line hint (SketchTooltip) or anything the user operates (SketchPopover).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { HoverCard } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { space } from "../tokens";

export interface SketchHoverCardProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** How long the pointer or focus rests before it opens, in ms. Default 700. */
  openDelay?: number;
  /** How long after leaving before it closes, in ms. Default 300. */
  closeDelay?: number;
  children?: ReactNode;
}

export const SketchHoverCard = (props: SketchHoverCardProps) => <HoverCard.Root {...props} />;

export interface SketchHoverCardTriggerProps extends Omit<ComponentPropsWithoutRef<"a">, "children"> {
  /** One focusable element, usually a link; it receives the ref and the handlers. */
  children: ReactElement;
}

/* @__PURE__ */
export const SketchHoverCardTrigger = forwardRef<HTMLAnchorElement, SketchHoverCardTriggerProps>(
  function SketchHoverCardTrigger({ children, ...rest }, ref) {
    return (
      <HoverCard.Trigger asChild ref={ref} {...rest}>
        {children}
      </HoverCard.Trigger>
    );
  },
);

export interface SketchHoverCardContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which side of the trigger to open on. It flips when there is no room. Default "bottom". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment against the trigger. Default "center". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and card, in px. Default 6. */
  sideOffset?: number;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
  /** Inner padding. Default space[3]. */
  padding?: string;
}

/* @__PURE__ */
export const SketchHoverCardContent = forwardRef<HTMLDivElement, SketchHoverCardContentProps>(
  function SketchHoverCardContent(
    { side = "bottom", align = "center", sideOffset = 8, container, padding = space[3], style, children, ...rest },
    ref,
  ) {
    const target = useResolvedPortalContainer(container);
    return (
      <HoverCard.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <HoverCard.Content asChild side={side} align={align} sideOffset={sideOffset} collisionPadding={8}>
            <SketchFloatingPanel ref={ref} padding={padding} style={{ zIndex: floatingZIndex, minWidth: 240, maxWidth: 360, ...style }} {...rest}>
              {children}
            </SketchFloatingPanel>
          </HoverCard.Content>
        </PortalThemeScope>
      </HoverCard.Portal>
    );
  },
);
