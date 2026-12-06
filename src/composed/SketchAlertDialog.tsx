/**
 * A confirm dialog that stops the page until it is answered: delete, discard, sign out. Built
 * from parts:
 *
 *   <SketchAlertDialog>
 *     <SketchAlertDialogTrigger><SketchButton>Delete project</SketchButton></SketchAlertDialogTrigger>
 *     <SketchAlertDialogContent>
 *       <SketchAlertDialogTitle>Delete this project?</SketchAlertDialogTitle>
 *       <SketchAlertDialogDescription>Its pages go with it. This can't be undone.</SketchAlertDialogDescription>
 *       <SketchAlertDialogFooter>
 *         <SketchAlertDialogCancel>Cancel</SketchAlertDialogCancel>
 *         <SketchAlertDialogAction onClick={remove}>Delete</SketchAlertDialogAction>
 *       </SketchAlertDialogFooter>
 *     </SketchAlertDialogContent>
 *   </SketchAlertDialog>
 *
 * It is `role="alertdialog"`. Focus starts on Cancel, so Enter is the safe answer; a click on the
 * backdrop does not close it; Escape cancels. Both buttons close it and focus returns to what
 * opened it. To wait for a request, call `event.preventDefault()` in the action's `onClick`, show
 * `loading` and set `open` to false when it is done.
 * Not for a form or a message with no question (SketchModal), or something that can simply be
 * undone (do it, then `toast()` with an undo).
 */
import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { AlertDialog } from "../_behaviour";
import { SketchDialogSurface } from "../_behaviour/SketchDialogLayer";
import {
  SketchDialogTitle,
  SketchDialogDescription,
  type SketchDialogTitleProps,
  type SketchDialogDescriptionProps,
} from "../_behaviour/SketchDialogParts";
import { useOpenState } from "../_behaviour/useOpenState";
import { SketchCard } from "../primitives/SketchCard";
import { SketchButton, type SketchButtonProps } from "../primitives/SketchButton";
import { space } from "../tokens";

const OpenContext = createContext(false);

export interface SketchAlertDialogProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export const SketchAlertDialog = ({ open, defaultOpen, onOpenChange, children }: SketchAlertDialogProps) => {
  const [isOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange });
  return (
    <AlertDialog.Root open={isOpen} onOpenChange={setOpen}>
      <OpenContext.Provider value={isOpen}>{children}</OpenContext.Provider>
    </AlertDialog.Root>
  );
};

export interface SketchAlertDialogTriggerProps {
  /** One element, usually a SketchButton; it receives the ref, the handlers and aria-expanded. */
  children: ReactElement;
}

export const SketchAlertDialogTrigger = ({ children }: SketchAlertDialogTriggerProps) => (
  <AlertDialog.Trigger asChild>{children}</AlertDialog.Trigger>
);

export interface SketchAlertDialogContentProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
  /** Freeze the page's scroll while open. Default true; set false in an embed. */
  lockScroll?: boolean;
}

/* @__PURE__ */
export const SketchAlertDialogContent = forwardRef<HTMLDivElement, SketchAlertDialogContentProps>(
  function SketchAlertDialogContent({ children, ...rest }, ref) {
    const isOpen = useContext(OpenContext);
    return (
      <SketchDialogSurface
        ref={ref}
        // AlertDialog has no plain "close"; its action is one (Cancel also claims the first focus).
        kit={{ ...AlertDialog, Close: AlertDialog.Action }}
        isOpen={isOpen}
        zIndex={9999}
        panelStyle={{ inset: 0, margin: "auto", width: "fit-content", height: "fit-content", maxWidth: "90vw" }}
        panelMotion={{
          initial: { opacity: 0, y: 20, scale: 0.92, rotate: -0.5 },
          animate: { opacity: 1, y: 0, scale: 1, rotate: 0 },
          exit: { opacity: 0, y: 12, scale: 0.96 },
        }}
        {...rest}
      >
        <SketchCard
          surface
          style={{ width: 420, maxWidth: "90vw", maxHeight: "80vh", overflow: "auto", padding: space[6] }}
        >
          {children}
        </SketchCard>
      </SketchDialogSurface>
    );
  },
);

export type SketchAlertDialogTitleProps = SketchDialogTitleProps;

/* @__PURE__ */
export const SketchAlertDialogTitle = forwardRef<HTMLElement, SketchAlertDialogTitleProps>(
  function SketchAlertDialogTitle({ as = "h2", style, ...rest }, ref) {
    return <SketchDialogTitle ref={ref} as={as} style={{ display: "block", marginBottom: space[2], ...style }} {...rest} />;
  },
);

export type SketchAlertDialogDescriptionProps = SketchDialogDescriptionProps;
export const SketchAlertDialogDescription = SketchDialogDescription;

export type SketchAlertDialogFooterProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchAlertDialogFooter = forwardRef<HTMLDivElement, SketchAlertDialogFooterProps>(
  function SketchAlertDialogFooter({ style, ...rest }, ref) {
    return (
      <div
        ref={ref}
        {...rest}
        style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: space[3], marginTop: space[4], ...style }}
      />
    );
  },
);

export type SketchAlertDialogCancelProps = SketchButtonProps;

/** The safe answer: a secondary SketchButton that closes the dialog and takes the first focus. */
/* @__PURE__ */
export const SketchAlertDialogCancel = forwardRef<HTMLElement, SketchAlertDialogCancelProps>(
  function SketchAlertDialogCancel(props, ref) {
    return (
      <AlertDialog.Cancel asChild>
        <SketchButton ref={ref} {...props} />
      </AlertDialog.Cancel>
    );
  },
);

export type SketchAlertDialogActionProps = SketchButtonProps;

/** The confirming answer: a primary SketchButton that closes the dialog. */
/* @__PURE__ */
export const SketchAlertDialogAction = forwardRef<HTMLElement, SketchAlertDialogActionProps>(
  function SketchAlertDialogAction({ variant = "primary", ...rest }, ref) {
    return (
      <AlertDialog.Action asChild>
        <SketchButton ref={ref} variant={variant} {...rest} />
      </AlertDialog.Action>
    );
  },
);
