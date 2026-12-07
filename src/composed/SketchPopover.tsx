/**
 * Floating content anchored to a trigger: a mini form, a filter panel, details on demand.
 * Opens on click, closes on Escape, an outside click or the trigger again; it flips and shifts
 * to stay on screen, and moves focus in and back out. Built from parts:
 *
 *   <SketchPopover>
 *     <SketchPopoverTrigger><SketchButton>Filters</SketchButton></SketchPopoverTrigger>
 *     <SketchPopoverContent>…</SketchPopoverContent>
 *   </SketchPopover>
 *
 * The trigger takes one element child and wires it up; it renders nothing of its own.
 * Not for a list of actions (SketchDropdownMenu), a hover hint (SketchTooltip) or a blocking
 * question (SketchAlertDialog).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { Popover } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { space } from "../tokens";

export interface SketchPopoverProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When true, the rest of the page is inert while open. Default false. */
  modal?: boolean;
  children?: ReactNode;
}

export const SketchPopover = ({ open, defaultOpen, onOpenChange, modal = false, children }: SketchPopoverProps) => (
  <Popover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
    {children}
  </Popover.Root>
);

export interface SketchPopoverTriggerProps {
  /** One element, usually a SketchButton; it receives the ref, the handlers and aria-expanded. */
  children: ReactElement;
}

export const SketchPopoverTrigger = ({ children }: SketchPopoverTriggerProps) => (
  <Popover.Trigger asChild>{children}</Popover.Trigger>
);

/** Position the popover against this element instead of the trigger. */
export const SketchPopoverAnchor = ({ children }: { children: ReactElement }) => (
  <Popover.Anchor asChild>{children}</Popover.Anchor>
);

export interface SketchPopoverContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which side of the trigger to open on. It flips when there is no room. Default "bottom". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment against the trigger. Default "center". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and panel, in px. Default 12. */
  sideOffset?: number;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
  /** Inner padding. Default space[4]. */
  padding?: string;
}

/** Focus the first thing inside on open, like Radix, but with the caret at the end of a text field instead of its text selected. */
function focusFirst(e: Event) {
  e.preventDefault();
  const panel = e.currentTarget as HTMLElement | null;
  const first = panel?.querySelector<HTMLElement>('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
  if (!first) {
    panel?.focus();
    return;
  }
  first.focus();
  if (first instanceof HTMLTextAreaElement || (first instanceof HTMLInputElement && /^(text|search|url|tel|email|password|number)?$/.test(first.type))) {
    try {
      const end = first.value.length;
      first.setSelectionRange(end, end);
    } catch {
      /* number and email inputs have no selection */
    }
  }
}

/* @__PURE__ */
export const SketchPopoverContent = forwardRef<HTMLDivElement, SketchPopoverContentProps>(function SketchPopoverContent(
  { side = "bottom", align = "center", sideOffset = 12, container, padding = space[4], children, ...rest },
  ref,
) {
  const target = useResolvedPortalContainer(container);
  return (
    <Popover.Portal container={target as HTMLElement | null}>
      <PortalThemeScope>
        <Popover.Content asChild side={side} align={align} sideOffset={sideOffset} collisionPadding={8} onOpenAutoFocus={focusFirst}>
          <SketchFloatingPanel ref={ref} padding={padding} {...rest}>
            {children}
          </SketchFloatingPanel>
        </Popover.Content>
      </PortalThemeScope>
    </Popover.Portal>
  );
});

/** A button inside the content that closes the popover, e.g. "Done". One element child. */
export const SketchPopoverClose = ({ children }: { children: ReactElement }) => (
  <Popover.Close asChild>{children}</Popover.Close>
);
