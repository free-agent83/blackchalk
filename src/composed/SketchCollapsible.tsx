/**
 * One region that shows and hides: "Advanced settings", "Show 12 more". Built from parts:
 *
 *   <SketchCollapsible>
 *     <SketchCollapsibleTrigger><SketchButton>Advanced</SketchButton></SketchCollapsibleTrigger>
 *     <SketchCollapsibleContent>…</SketchCollapsibleContent>
 *   </SketchCollapsible>
 *
 * The trigger takes one element child and wires it up (`aria-expanded`, `data-state`); it renders
 * nothing of its own. The content opens and closes like a SketchAccordion panel: a height
 * animation (none in `blackchalk/static`), and while closed it stays in the DOM but `inert`, so
 * form fields in it keep their values and nothing in it can be reached.
 * `open`/`defaultOpen`/`onOpenChange`; `disabled` locks the trigger.
 * Not for a stack of titled sections (SketchAccordion) or content that floats over the page
 * (SketchPopover).
 */
import { createContext, forwardRef, useContext, type ComponentPropsWithoutRef, type ReactElement } from "react";
import { motion } from "motion/react";
import { Collapsible } from "../_behaviour";
import { useOpenState } from "../_behaviour/useOpenState";
import { sketchPanelSpring } from "../animations";

const OpenContext = createContext(false);

export interface SketchCollapsibleProps extends ComponentPropsWithoutRef<"div"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger cannot be used; the content stays as it is. */
  disabled?: boolean;
}

/* @__PURE__ */
export const SketchCollapsible = forwardRef<HTMLDivElement, SketchCollapsibleProps>(function SketchCollapsible(
  { open: openProp, defaultOpen, onOpenChange, disabled, ...rest },
  ref,
) {
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  return (
    <OpenContext.Provider value={open}>
      <Collapsible.Root {...rest} ref={ref} open={open} onOpenChange={setOpen} disabled={disabled} />
    </OpenContext.Provider>
  );
});

export interface SketchCollapsibleTriggerProps extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  /** One element, usually a SketchButton; it receives the ref, the handlers and `aria-expanded`. */
  children: ReactElement;
}

/* @__PURE__ */
export const SketchCollapsibleTrigger = forwardRef<HTMLButtonElement, SketchCollapsibleTriggerProps>(
  function SketchCollapsibleTrigger({ children, ...rest }, ref) {
    return (
      <Collapsible.Trigger asChild ref={ref} {...rest}>
        {children}
      </Collapsible.Trigger>
    );
  },
);

/** The ref, `className`, `style` and native props go on the box around your content. */
export type SketchCollapsibleContentProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchCollapsibleContent = forwardRef<HTMLDivElement, SketchCollapsibleContentProps>(
  function SketchCollapsibleContent(props, ref) {
    const open = useContext(OpenContext);
    return (
      // Two boxes: the outer one animates its height, the inner one takes the caller's styling,
      // so their padding never leaves a closed region with height.
      <Collapsible.Content forceMount asChild>
        <motion.div
          inert={!open ? true : undefined}
          initial={false}
          animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
          transition={sketchPanelSpring}
          // The margin leaves room for the focus halo of a control at the edge of an open region.
          style={{ overflow: "clip", overflowClipMargin: open ? 8 : 0 }}
        >
          <div {...props} ref={ref} />
        </motion.div>
      </Collapsible.Content>
    );
  },
);
